import * as reviewService from "./review.service.js";

export const createReview = async (req, res) => {
  try {
    const review = await reviewService.createReview(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProductReviews = async (req, res) => {
  try {
    const result = await reviewService.getProductReviews(req.params.productId);

    res.status(200).json({
      success: true,
      message: "Product reviews fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyReviews = async (req, res) => {
  try {
    const reviews = await reviewService.getMyReviews(req.user._id);

    res.status(200).json({
      success: true,
      message: "My reviews fetched successfully",
      total: reviews.length,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateReview = async (req, res) => {
  try {
    const review = await reviewService.updateReview(
      req.user._id,
      req.params.id,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteReview = async (req, res) => {
  try {
    await reviewService.deleteReview(req.user._id, req.params.id);

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllReviews = async (req, res) => {
  try {
    const reviews = await reviewService.getAllReviews();

    res.status(200).json({
      success: true,
      message: "All reviews fetched successfully",
      total: reviews.length,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const approveReview = async (req, res) => {
  try {
    const review = await reviewService.approveReview(
      req.params.id,
      req.body.isApproved,
    );

    res.status(200).json({
      success: true,
      message: req.body.isApproved
        ? "Review approved successfully"
        : "Review unapproved successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
