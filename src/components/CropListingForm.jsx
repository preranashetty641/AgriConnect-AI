
import { useEffect, useRef, useState } from 'react'
import './CropListingForm.css'

const initialFormValues = {
  cropName: '',
  category: '',
  quantity: '',
  quantityUnit: 'quintal',
  expectedPrice: '',
  location: '',
  harvestDate: '',
  availableUntil: '',
  quality: '',
  description: '',
}

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageSize = 5 * 1024 * 1024

function validateForm(values) {
  const errors = {}

  if (!values.cropName.trim()) errors.cropName = 'Enter crop name.'
  if (!values.category) errors.category = 'Choose a category.'

  if (!values.quantity.trim() || !Number.isFinite(Number(values.quantity)) || Number(values.quantity) <= 0) {
    errors.quantity = 'Enter a quantity greater than zero.'
  }

  if (!values.expectedPrice.trim() || !Number.isFinite(Number(values.expectedPrice)) || Number(values.expectedPrice) <= 0) {
    errors.expectedPrice = 'Enter a price greater than zero.'
  }

  if (!values.location.trim()) errors.location = 'Enter a location.'
  if (!values.harvestDate) errors.harvestDate = 'Choose a harvest date.'
  if (!values.quality) errors.quality = 'Choose a quality grade.'

  if (!values.description.trim()) errors.description = 'Add a description.'
  else if (values.description.length > 500) errors.description = 'Description must be 500 characters or fewer.'

  if (values.availableUntil && values.harvestDate && values.availableUntil < values.harvestDate) {
    errors.availableUntil = 'Availability must end on or after harvest date.'
  }

  return errors
}

function FieldError({ children }) {
  if (!children) return null
  return <span className="crop-field-error">{children}</span>
}

export default function CropListingForm({
  onCancel,
  onSubmit,
  initialValues,
  isEditing = false,
}) {
  const [values, setValues] = useState(() => ({
    ...initialFormValues,
    ...(initialValues || {}),
  }))

  const [errors, setErrors] = useState({})
  const [imageSelection, setImageSelection] = useState(null)
  const [imageError, setImageError] = useState('')
  const [saving, setSaving] = useState(false)

  const imageInputRef = useRef(null)

  useEffect(() => {
    setValues({
      ...initialFormValues,
      ...(initialValues || {}),
    })
    setErrors({})
  }, [initialValues])

  useEffect(() => {
    const previewUrl = imageSelection?.previewUrl

    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [imageSelection])

  const updateField = (event) => {
    const { name, value } = event.target

    setValues(current => ({
      ...current,
      [name]: value,
    }))

    setErrors(current => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImageSelection(null)
    setImageError('')

    if (!allowedImageTypes.includes(file.type)) {
      setImageError('Choose JPG, PNG, or WebP.')
      event.target.value = ''
      return
    }

    if (file.size > maxImageSize) {
      setImageError('Image must be 5 MB or smaller.')
      event.target.value = ''
      return
    }

    setImageSelection({
      file,
      previewUrl: URL.createObjectURL(file),
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return
    if (imageError) return

    setSaving(true)

    try {
      await onSubmit({
        cropName: values.cropName.trim(),
        category: values.category,
        quantity: values.quantity,
        quantityUnit: values.quantityUnit,
        expectedPrice: Number(values.expectedPrice),
        location: values.location.trim(),
        harvestDate: values.harvestDate,
        availableUntil: values.availableUntil,
        quality: values.quality,
        description: values.description.trim(),
        imageFile: imageSelection?.file ?? null,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="crop-form-view" aria-labelledby="crop-form-title">
      <button className="crop-form-back" type="button" onClick={onCancel}>
        ← Back to overview
      </button>

      <div className="crop-form-heading">
        <span className="crop-form-eyebrow">GROW YOUR MARKET</span>
        <h1 id="crop-form-title">
          {isEditing ? 'Edit crop listing' : 'List a new crop'}
        </h1>
        <p>
          {isEditing
            ? 'Update the details of your crop listing.'
            : 'Share the details of your harvest so buyers can find your produce.'}
        </p>
      </div>

      <div className="crop-form-demo-note" role="note">
        <span className="crop-form-note-icon">✳</span>
        <p>
          <strong>Database listing.</strong> Your crop details will be saved to AgriConnect.
        </p>
      </div>

      <form className="crop-listing-form" noValidate onSubmit={handleSubmit}>
        <div className="crop-form-section-heading">
          <span>01</span>
          <div>
            <h2>Crop details</h2>
            <p>Tell buyers what you're offering.</p>
          </div>
        </div>

        <div className="crop-form-grid">

          <div className="crop-form-field">
            <label htmlFor="crop-cropName">Crop name *</label>
            <input
              id="crop-cropName"
              name="cropName"
              value={values.cropName}
              onChange={updateField}
              placeholder="e.g. Ragi"
              maxLength={80}
              required
            />
            <FieldError>{errors.cropName}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-category">Category *</label>
            <select
              id="crop-category"
              name="category"
              value={values.category}
              onChange={updateField}
              required
            >
              <option value="">Select category</option>
              <option value="Grains & cereals">Grains & cereals</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Pulses">Pulses</option>
              <option value="Oilseeds">Oilseeds</option>
              <option value="Spices">Spices</option>
              <option value="Commercial & plantation crops">Commercial & plantation crops</option>
              <option value="Other">Other</option>
            </select>
            <FieldError>{errors.category}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-quantity">Quantity *</label>
            <div className="crop-quantity-control">
              <input
                id="crop-quantity"
                name="quantity"
                type="number"
                min="0.01"
                step="any"
                value={values.quantity}
                onChange={updateField}
                placeholder="25"
                required
              />

              <select
                id="crop-quantityUnit"
                name="quantityUnit"
                value={values.quantityUnit}
                onChange={updateField}
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="tonne">tonne</option>
              </select>
            </div>
            <FieldError>{errors.quantity}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-expectedPrice">Expected price per unit *</label>
            <div className="crop-price-control">
              <span>₹</span>
              <input
                id="crop-expectedPrice"
                name="expectedPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={values.expectedPrice}
                onChange={updateField}
                placeholder="2400"
                required
              />
            </div>
            <FieldError>{errors.expectedPrice}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-location">Location *</label>
            <input
              id="crop-location"
              name="location"
              value={values.location}
              onChange={updateField}
              placeholder="e.g. Shivamogga, Karnataka"
              required
            />
            <FieldError>{errors.location}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-quality">Quality grade *</label>
            <select
              id="crop-quality"
              name="quality"
              value={values.quality}
              onChange={updateField}
              required
            >
              <option value="">Select quality</option>
              <option value="Grade A">Grade A · Premium</option>
              <option value="Grade B">Grade B · Good</option>
              <option value="Grade C">Grade C · Standard</option>
            </select>
            <FieldError>{errors.quality}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-harvestDate">Harvest date *</label>
            <input
              id="crop-harvestDate"
              name="harvestDate"
              type="date"
              value={values.harvestDate}
              onChange={updateField}
              required
            />
            <FieldError>{errors.harvestDate}</FieldError>
          </div>

          <div className="crop-form-field">
            <label htmlFor="crop-availableUntil">
              Available until (optional)
            </label>
            <input
              id="crop-availableUntil"
              name="availableUntil"
              type="date"
              value={values.availableUntil}
              onChange={updateField}
            />
            <FieldError>{errors.availableUntil}</FieldError>
          </div>

          <div className="crop-form-field crop-form-field-full">
            <label htmlFor="crop-description">Description *</label>
            <textarea
              id="crop-description"
              name="description"
              value={values.description}
              onChange={updateField}
              placeholder="Describe your crop and growing practices."
              rows={4}
              maxLength={500}
              required
            />
            <span className="crop-field-hint">
              {values.description.length}/500 characters
            </span>
            <FieldError>{errors.description}</FieldError>
          </div>

          <div className="crop-form-field crop-form-field-full">
            <label htmlFor="crop-image">Crop image (optional)</label>
            <div className="crop-image-upload">
              <input
                id="crop-image"
                ref={imageInputRef}
                className="crop-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              <p className="crop-field-hint">
                JPG, PNG, WebP · up to 5 MB
              </p>

              {imageSelection && (
                <div className="crop-image-preview">
                  <img
                    src={imageSelection.previewUrl}
                    alt="Crop preview"
                  />

                  <div>
                    <strong>{imageSelection.file.name}</strong>
                    <span>
                      {(imageSelection.file.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  </div>

                  <button
                    className="crop-image-remove"
                    type="button"
                    onClick={() => {
                      setImageSelection(null)
                      setImageError('')
                      if (imageInputRef.current) {
                        imageInputRef.current.value = ''
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              {imageError && (
                <FieldError>{imageError}</FieldError>
              )}
            </div>
          </div>
        </div>

        <div className="crop-form-footer">
          <p>* Required fields</p>

          <div>
            <button
              className="crop-form-cancel"
              type="button"
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="crop-form-submit"
              type="submit"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Add crop listing'}
              <span aria-hidden="true"> →</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  )
}
