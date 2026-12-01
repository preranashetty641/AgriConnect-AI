from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DB = "agriconnect.db"


def get_connection():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    return con


def init_db():
    with get_connection() as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS crops (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                category TEXT,
                quantity REAL,
                unit TEXT,
                price REAL,
                location TEXT,
                description TEXT
            )
        """)

        existing_columns = {
            row["name"]
            for row in con.execute("PRAGMA table_info(crops)").fetchall()
        }

        new_columns = {
            "harvest_date": "TEXT",
            "available_until": "TEXT",
            "quality": "TEXT"
        }

        for column, column_type in new_columns.items():
            if column not in existing_columns:
                con.execute(
                    f"ALTER TABLE crops ADD COLUMN {column} {column_type}"
                )

        # BIDS TABLE
        con.execute("""
            CREATE TABLE IF NOT EXISTS bids (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop_id INTEGER NOT NULL,
                buyer_name TEXT NOT NULL,
                buyer_email TEXT NOT NULL,
                quantity REAL NOT NULL,
                offered_price REAL NOT NULL,
                message TEXT,
                status TEXT NOT NULL DEFAULT 'Pending',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE
            )
        """)

        # ORDERS TABLE
        con.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bid_id INTEGER NOT NULL UNIQUE,
                crop_id INTEGER NOT NULL,
                buyer_name TEXT NOT NULL,
                buyer_email TEXT NOT NULL,
                quantity REAL NOT NULL,
                unit_price REAL NOT NULL,
                total_price REAL NOT NULL,
                status TEXT NOT NULL DEFAULT 'Confirmed',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (bid_id) REFERENCES bids(id),
                FOREIGN KEY (crop_id) REFERENCES crops(id)
            )
        """)


def validate_crop(data):
    name = str(data.get("name", "")).strip()
    category = str(data.get("category", "")).strip()
    location = str(data.get("location", "")).strip()
    unit = str(data.get("unit", "kg")).strip()
    description = str(data.get("description", "")).strip()
    harvest_date = str(data.get("harvest_date", "")).strip()
    available_until = str(data.get("available_until", "")).strip()
    quality = str(data.get("quality", "")).strip()

    try:
        quantity = float(data.get("quantity"))
        price = float(data.get("price"))
    except (TypeError, ValueError):
        return None, "Quantity and price must be valid numbers."

    if not name:
        return None, "Crop name is required."

    if not category:
        return None, "Category is required."

    if quantity <= 0:
        return None, "Quantity must be greater than zero."

    if price < 0:
        return None, "Price cannot be negative."

    if not location:
        return None, "Location is required."

    if len(name) > 80:
        return None, "Crop name must be 80 characters or less."

    if len(description) > 500:
        return None, "Description must be 500 characters or less."

    if harvest_date and available_until and available_until < harvest_date:
        return None, "Availability date cannot be before harvest date."

    crop = {
        "name": name,
        "category": category,
        "quantity": quantity,
        "unit": unit,
        "price": price,
        "location": location,
        "description": description,
        "harvest_date": harvest_date,
        "available_until": available_until,
        "quality": quality
    }

    return crop, None


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():
    return jsonify({"message": "AgriConnect AI backend running"})


# --------------------------------------------------
# CROPS
# --------------------------------------------------

@app.get("/api/crops")
def get_crops():
    with get_connection() as con:
        rows = con.execute(
            "SELECT * FROM crops ORDER BY id DESC"
        ).fetchall()

        return jsonify([dict(row) for row in rows])


@app.post("/api/crops")
def add_crop():
    data = request.get_json(silent=True) or {}
    crop, error = validate_crop(data)

    if error:
        return jsonify({"error": error}), 400

    with get_connection() as con:
        cur = con.execute("""
            INSERT INTO crops (
                name, category, quantity, unit, price,
                location, description, harvest_date,
                available_until, quality
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            crop["name"],
            crop["category"],
            crop["quantity"],
            crop["unit"],
            crop["price"],
            crop["location"],
            crop["description"],
            crop["harvest_date"],
            crop["available_until"],
            crop["quality"]
        ))

        crop_id = cur.lastrowid

        saved_crop = con.execute(
            "SELECT * FROM crops WHERE id = ?", (crop_id,)
        ).fetchone()

        return jsonify(dict(saved_crop)), 201


@app.put("/api/crops/<int:crop_id>")
def update_crop(crop_id):
    data = request.get_json(silent=True) or {}
    crop, error = validate_crop(data)

    if error:
        return jsonify({"error": error}), 400

    with get_connection() as con:
        existing = con.execute(
            "SELECT id FROM crops WHERE id = ?", (crop_id,)
        ).fetchone()

        if not existing:
            return jsonify({"error": "Crop not found"}), 404

        con.execute("""
            UPDATE crops
            SET name = ?,
                category = ?,
                quantity = ?,
                unit = ?,
                price = ?,
                location = ?,
                description = ?,
                harvest_date = ?,
                available_until = ?,
                quality = ?
            WHERE id = ?
        """, (
            crop["name"],
            crop["category"],
            crop["quantity"],
            crop["unit"],
            crop["price"],
            crop["location"],
            crop["description"],
            crop["harvest_date"],
            crop["available_until"],
            crop["quality"],
            crop_id
        ))

        saved_crop = con.execute(
            "SELECT * FROM crops WHERE id = ?", (crop_id,)
        ).fetchone()

        return jsonify(dict(saved_crop))


@app.delete("/api/crops/<int:crop_id>")
def delete_crop(crop_id):
    with get_connection() as con:
        cur = con.execute(
            "DELETE FROM crops WHERE id = ?", (crop_id,)
        )

        if cur.rowcount == 0:
            return jsonify({"error": "Crop not found"}), 404

        return jsonify({"message": "Crop deleted successfully"})


# --------------------------------------------------
# BIDS
# --------------------------------------------------

@app.get("/api/bids")
def get_bids():
    crop_id = request.args.get("crop_id")

    with get_connection() as con:
        if crop_id:
            try:
                crop_id = int(crop_id)
            except ValueError:
                return jsonify({"error": "Invalid crop ID"}), 400

            rows = con.execute("""
                SELECT bids.*, crops.name AS crop_name,
                       crops.unit AS crop_unit,
                       crops.price AS crop_listing_price,
                       crops.location AS crop_location
                FROM bids
                JOIN crops ON bids.crop_id = crops.id
                WHERE bids.crop_id = ?
                ORDER BY bids.id DESC
            """, (crop_id,)).fetchall()
        else:
            rows = con.execute("""
                SELECT bids.*, crops.name AS crop_name,
                       crops.unit AS crop_unit,
                       crops.price AS crop_listing_price,
                       crops.location AS crop_location
                FROM bids
                JOIN crops ON bids.crop_id = crops.id
                ORDER BY bids.id DESC
            """).fetchall()

        return jsonify([dict(row) for row in rows])


@app.get("/api/crops/<int:crop_id>/bids")
def get_crop_bids(crop_id):
    with get_connection() as con:
        crop = con.execute(
            "SELECT id FROM crops WHERE id = ?", (crop_id,)
        ).fetchone()

        if not crop:
            return jsonify({"error": "Crop not found"}), 404

        rows = con.execute("""
            SELECT bids.*, crops.name AS crop_name,
                   crops.unit AS crop_unit,
                   crops.price AS crop_listing_price,
                   crops.location AS crop_location
            FROM bids
            JOIN crops ON bids.crop_id = crops.id
            WHERE bids.crop_id = ?
            ORDER BY bids.id DESC
        """, (crop_id,)).fetchall()

        return jsonify([dict(row) for row in rows])


@app.post("/api/bids")
def create_bid():
    data = request.get_json(silent=True) or {}

    buyer_name = str(data.get("buyer_name", "")).strip()
    buyer_email = str(data.get("buyer_email", "")).strip()
    message = str(data.get("message", "")).strip()

    try:
        crop_id = int(data.get("crop_id"))
        quantity = float(data.get("quantity"))
        offered_price = float(data.get("offered_price"))
    except (TypeError, ValueError):
        return jsonify({
            "error": "Crop ID, quantity and offer price must be valid numbers."
        }), 400

    if not buyer_name:
        return jsonify({"error": "Buyer name is required."}), 400

    if not buyer_email or "@" not in buyer_email:
        return jsonify({"error": "A valid buyer email is required."}), 400

    if quantity <= 0:
        return jsonify({"error": "Bid quantity must be greater than zero."}), 400

    if offered_price <= 0:
        return jsonify({"error": "Offer price must be greater than zero."}), 400

    if len(message) > 500:
        return jsonify({"error": "Message must be 500 characters or less."}), 400

    with get_connection() as con:
        crop = con.execute(
            "SELECT * FROM crops WHERE id = ?", (crop_id,)
        ).fetchone()

        if not crop:
            return jsonify({"error": "Crop listing not found."}), 404

        if quantity > float(crop["quantity"]):
            return jsonify({
                "error": "Bid quantity exceeds the listed crop quantity."
            }), 400

        cur = con.execute("""
            INSERT INTO bids (
                crop_id, buyer_name, buyer_email,
                quantity, offered_price, message
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            crop_id,
            buyer_name,
            buyer_email,
            quantity,
            offered_price,
            message
        ))

        bid_id = cur.lastrowid

        saved_bid = con.execute("""
            SELECT bids.*, crops.name AS crop_name,
                   crops.unit AS crop_unit,
                   crops.price AS crop_listing_price,
                   crops.location AS crop_location
            FROM bids
            JOIN crops ON bids.crop_id = crops.id
            WHERE bids.id = ?
        """, (bid_id,)).fetchone()

        return jsonify(dict(saved_bid)), 201


# --------------------------------------------------
# ACCEPT / REJECT BID + CREATE ORDER
# --------------------------------------------------

@app.put("/api/bids/<int:bid_id>")
def update_bid_status(bid_id):
    data = request.get_json(silent=True) or {}
    status = str(data.get("status", "")).strip()

    if status not in ["Accepted", "Rejected"]:
        return jsonify({
            "error": "Bid status must be Accepted or Rejected."
        }), 400

    with get_connection() as con:

        bid = con.execute("""
            SELECT bids.*, crops.name AS crop_name,
                   crops.unit AS crop_unit,
                   crops.quantity AS available_quantity
            FROM bids
            JOIN crops ON bids.crop_id = crops.id
            WHERE bids.id = ?
        """, (bid_id,)).fetchone()

        if not bid:
            return jsonify({"error": "Bid not found."}), 404

        if bid["status"] != "Pending":
            return jsonify({
                "error": "Only pending bids can be updated."
            }), 400

        # REJECT BID
        if status == "Rejected":
            con.execute(
                "UPDATE bids SET status = 'Rejected' WHERE id = ?",
                (bid_id,)
            )

            return jsonify({
                "message": "Bid rejected successfully.",
                "bid_id": bid_id,
                "status": "Rejected"
            })

        # ACCEPT BID
        if bid["quantity"] > bid["available_quantity"]:
            return jsonify({
                "error": "Not enough crop quantity remaining to accept this bid."
            }), 400

        total_price = bid["quantity"] * bid["offered_price"]

        # Reduce available crop stock
        con.execute("""
            UPDATE crops
            SET quantity = quantity - ?
            WHERE id = ?
        """, (bid["quantity"], bid["crop_id"]))

        # Update bid status
        con.execute(
            "UPDATE bids SET status = 'Accepted' WHERE id = ?",
            (bid_id,)
        )

        # Create order
        cur = con.execute("""
            INSERT INTO orders (
                bid_id, crop_id, buyer_name, buyer_email,
                quantity, unit_price, total_price
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            bid_id,
            bid["crop_id"],
            bid["buyer_name"],
            bid["buyer_email"],
            bid["quantity"],
            bid["offered_price"],
            total_price
        ))

        order_id = cur.lastrowid

        order = con.execute("""
            SELECT orders.*, crops.name AS crop_name,
                   crops.unit AS crop_unit,
                   crops.location AS crop_location
            FROM orders
            JOIN crops ON orders.crop_id = crops.id
            WHERE orders.id = ?
        """, (order_id,)).fetchone()

        return jsonify({
            "message": "Bid accepted and order created successfully.",
            "bid": {
                "id": bid_id,
                "status": "Accepted"
            },
            "order": dict(order)
        }), 200


# --------------------------------------------------
# ORDERS
# --------------------------------------------------

@app.get("/api/orders")
def get_orders():
    buyer_email = request.args.get("buyer_email", "").strip()

    with get_connection() as con:
        if buyer_email:
            rows = con.execute("""
                SELECT orders.*, crops.name AS crop_name,
                       crops.unit AS crop_unit,
                       crops.location AS crop_location
                FROM orders
                JOIN crops ON orders.crop_id = crops.id
                WHERE LOWER(orders.buyer_email) = LOWER(?)
                ORDER BY orders.id DESC
            """, (buyer_email,)).fetchall()
        else:
            rows = con.execute("""
                SELECT orders.*, crops.name AS crop_name,
                       crops.unit AS crop_unit,
                       crops.location AS crop_location
                FROM orders
                JOIN crops ON orders.crop_id = crops.id
                ORDER BY orders.id DESC
            """).fetchall()

        return jsonify([dict(row) for row in rows])


@app.get("/api/orders/<int:order_id>")
def get_order(order_id):
    with get_connection() as con:
        row = con.execute("""
            SELECT orders.*, crops.name AS crop_name,
                   crops.unit AS crop_unit,
                   crops.location AS crop_location
            FROM orders
            JOIN crops ON orders.crop_id = crops.id
            WHERE orders.id = ?
        """, (order_id,)).fetchone()

        if not row:
            return jsonify({"error": "Order not found."}), 404

        return jsonify(dict(row))
@app.get("/api/weather")
def get_live_weather():
    import urllib.request
    import urllib.parse
    import json

    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "City required"}), 400

    try:
        url = "https://geocoding-api.open-meteo.com/v1/search?name=" + urllib.parse.quote(city) + "&count=1"

        with urllib.request.urlopen(url, timeout=10) as response:
            geo = json.loads(response.read().decode())

        results = geo.get("results", [])
        if not results:
            return jsonify({"error": "City not found"}), 404

        loc = results[0]

        weather_url = (
            f"https://api.open-meteo.com/v1/forecast?"
            f"latitude={loc['latitude']}&longitude={loc['longitude']}"
            "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m"
            "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max"
            "&timezone=auto"
        )

        with urllib.request.urlopen(weather_url, timeout=10) as response:
            weather = json.loads(response.read().decode())

        return jsonify({
            "city": loc["name"],
            "country": loc.get("country"),
            "current": weather.get("current"),
            "daily": weather.get("daily"),
            "source": "Open-Meteo"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 502

# Initialize database
init_db()


if __name__ == "__main__":
    app.run(port=5000, debug=True)