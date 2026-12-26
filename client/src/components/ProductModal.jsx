import { useState } from 'react';

export function ProductModal({ product, onClose, onSave }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState({
    sku: product?.sku || '',
    name: product?.name || '',
    category: product?.category || '',
    quantity: product?.quantity ?? 0,
    minStock: product?.minStock ?? 5,
    unitPrice: product?.unitPrice ?? 0,
    supplier: product?.supplier || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.sku.trim() || !form.name.trim() || !form.category.trim()) {
      setError('SKU, Name, and Category are required.');
      return;
    }

    if (Number(form.quantity) < 0 || Number(form.minStock) < 0 || Number(form.unitPrice) < 0) {
      setError('Quantity, Min Stock, and Unit Price cannot be negative.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        sku: form.sku.trim().toUpperCase(),
        name: form.name.trim(),
        category: form.category.trim(),
        supplier: form.supplier.trim(),
        quantity: Number(form.quantity),
        minStock: Number(form.minStock),
        unitPrice: Number(form.unitPrice),
      };
      if (isEdit) {
        delete payload.quantity; // Use Stock Adjust for quantity changes to preserve audit trail
      }
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="sku">SKU *</label>
                <input
                  id="sku"
                  className="form-control"
                  value={form.sku}
                  onChange={(e) => updateField('sku', e.target.value)}
                  placeholder="e.g. KB-100"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <input
                  id="category"
                  className="form-control"
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  placeholder="e.g. Peripherals"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="name">Product Name *</label>
              <input
                id="name"
                className="form-control"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Mechanical Keyboard"
                required
              />
            </div>

            <div className="form-row">
              {!isEdit && (
                <div className="form-group">
                  <label htmlFor="quantity">Initial Quantity *</label>
                  <input
                    id="quantity"
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.quantity}
                    onChange={(e) => updateField('quantity', e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="minStock">Min Stock Alert *</label>
                <input
                  id="minStock"
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.minStock}
                  onChange={(e) => updateField('minStock', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="unitPrice">Unit Price (INR) *</label>
                <input
                  id="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  value={form.unitPrice}
                  onChange={(e) => updateField('unitPrice', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="supplier">Supplier</label>
              <input
                id="supplier"
                className="form-control"
                value={form.supplier}
                onChange={(e) => updateField('supplier', e.target.value)}
                placeholder="Optional supplier name"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
