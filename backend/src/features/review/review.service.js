import Review from "./review.modal.js";
import Product from "../products/product.model.js";
import Order from "../order/order.model.js";

export const createReview = async (userId, reviewData) => {
  const { product_id, order_id, rating, comment } = reviewData;

  const product = await Product.findById(product_id);

  if (!product) {
    throw new Error("Product not found");
  }

  const order = await Order.findOne({
    _id: order_id,
    user_id: userId,
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.orderStatus !== "delivered") {
    throw new Error("You can review only delivered orders");
  }

  const productExistsInOrder = order.items.some(
    (item) => item.product_id.toString() === product_id,
  );

  if (!productExistsInOrder) {
    throw new Error("This product was not found in your order");
  }

  const alreadyReviewed = await Review.findOne({
    user_id: userId,
    product_id,
    order_id,
  });

  if (alreadyReviewed) {
    throw new Error("You have already reviewed this product for this order");
  }

  const review = await Review.create({
    user_id: userId,
    product_id,
    order_id,
    rating,
    comment,
  });

  return review;
};

export const getProductReviews = async (productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const reviews = await Review.find({
    product_id: productId,
    isApproved: true,
  })
    .populate({
      path: "user_id",
      select: "name",
    })
    .sort({ createdAt: -1 });

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
      : 0;

  return {
    totalReviews,
    averageRating: Number(averageRating.toFixed(1)),
    reviews,
  };
};

export const getMyReviews = async (userId) => {
  const reviews = await Review.find({ user_id: userId })
    .populate({
      path: "product_id",
      select: "name slug image price brand",
    })
    .populate({
      path: "order_id",
      select: "orderNumber orderStatus",
    })
    .sort({ createdAt: -1 });

  return reviews;
};

export const updateReview = async (userId, reviewId, updateData) => {
  const review = await Review.findOne({
    _id: reviewId,
    user_id: userId,
  });

  if (!review) {
    throw new Error("Review not found");
  }

  if (updateData.rating !== undefined) {
    review.rating = updateData.rating;
  }

  if (updateData.comment !== undefined) {
    review.comment = updateData.comment;
  }

  await review.save();

  return review;
};

export const deleteReview = async (userId, reviewId) => {
  const review = await Review.findOne({
    _id: reviewId,
    user_id: userId,
  });

  if (!review) {
    throw new Error("Review not found");
  }

  await Review.findByIdAndDelete(reviewId);

  return review;
};

export const getAllReviews = async () => {
  const reviews = await Review.find()
    .populate({
      path: "user_id",
      select: "name email",
    })
    .populate({
      path: "product_id",
      select: "name slug image price brand",
    })
    .populate({
      path: "order_id",
      select: "orderNumber orderStatus",
    })
    .sort({ createdAt: -1 });

  return reviews;
};

export const approveReview = async (reviewId, isApproved) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    throw new Error("Review not found");
  }

  review.isApproved = isApproved;

  await review.save();

  return review;
};
