import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { StockMovement } from '../models/StockMovement.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  name_asc: { name: 1 },
  qty_asc: { quantity: 1 },
  qty_desc: { quantity: -1 },
};

function ensureValidId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID format', 400);
  }
}

export const getProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', status = 'all', sort = 'newest' } = req.query;

  const query = { user: req.user._id };

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { sku: regex }, { supplier: regex }];
  }

  if (category.trim() && category !== 'all') {
    query.category = category.trim();
  }

  if (status === 'out_of_stock') {
    query.quantity = 0;
  } else if (status === 'low_stock') {
    query.$expr = { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$minStock'] }] };
  } else if (status === 'in_stock') {
    query.$expr = { $gt: ['$quantity', '$minStock'] };
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;
  const products = await Product.find(query).sort(sortOrder);

  res.json({ products });
});

export const getProductStats = asyncHandler(async (req, res) => {
  const products = await Product.find({ user: req.user._id }).lean();

  let totalUnits = 0;
  let totalValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  const categorySet = new Set();

  for (const p of products) {
    totalUnits += p.quantity;
    totalValue += p.quantity * p.unitPrice;
    if (p.quantity === 0) {
      outOfStockCount += 1;
    } else if (p.quantity <= p.minStock) {
      lowStockCount += 1;
    }
    if (p.category) {
      categorySet.add(p.category);
    }
  }

  res.json({
    stats: {
      totalSKUs: products.length,
      totalUnits,
      totalValue: Number(totalValue.toFixed(2)),
      lowStockCount,
      outOfStockCount,
      categories: Array.from(categorySet).sort(),
    },
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({
    ...req.body,
    user: req.user._id,
  });

  if (product.quantity > 0) {
    await StockMovement.create({
      product: product._id,
      user: req.user._id,
      type: 'IN',
      quantity: product.quantity,
      previousQty: 0,
      newQty: product.quantity,
      note: 'Initial stock on product creation',
    });
  }

  res.status(201).json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidId(id);

  const product = await Product.findOneAndUpdate(
    { _id: id, user: req.user._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidId(id);

  const product = await Product.findOneAndDelete({ _id: id, user: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  await StockMovement.deleteMany({ product: id, user: req.user._id });
  res.json({ message: 'Product deleted successfully' });
});

export const adjustStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidId(id);

  const { type, quantity, note } = req.body;
  const product = await Product.findOne({ _id: id, user: req.user._id });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const previousQty = product.quantity;
  const delta = type === 'IN' ? quantity : -quantity;
  const newQty = previousQty + delta;

  if (newQty < 0) {
    throw new AppError(
      `Insufficient stock: cannot remove ${quantity} units when only ${previousQty} are available`,
      400
    );
  }

  product.quantity = newQty;
  await product.save();

  const movement = await StockMovement.create({
    product: product._id,
    user: req.user._id,
    type,
    quantity,
    previousQty,
    newQty,
    note,
  });

  res.json({ product, movement });
});

export const getStockMovements = asyncHandler(async (req, res) => {
  const { id } = req.params;
  ensureValidId(id);

  const product = await Product.findOne({ _id: id, user: req.user._id });
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const movements = await StockMovement.find({ product: id, user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ movements });
});

export const getAllStockMovements = asyncHandler(async (req, res) => {
  const { type = 'all', limit = '100' } = req.query;
  const query = { user: req.user._id };

  if (type === 'IN' || type === 'OUT') {
    query.type = type;
  }

  const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 200);

  const movements = await StockMovement.find(query)
    .populate('product', 'name sku category unitPrice')
    .sort({ createdAt: -1 })
    .limit(parsedLimit);

  res.json({ movements });
});
