import {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  clearWishlist,
  checkProductInWishlist,
  toggleWishlist,
} from "./whishList.service.js";

export const addToWishlistController = async (req, res) => {
  try {
    const wishlist = await addToWishlist(req.user._id, req.params.productId);

    res.status(200).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: wishlist,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyWishlistController = async (req, res) => {
  try {
    const wishlist = await getMyWishlist(req.user._id);

    res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      total: wishlist.products.length,
      data: wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const removeFromWishlistController = async (req, res) => {
  try {
    const wishlist = await removeFromWishlist(
      req.user._id,
      req.params.productId,
    );

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
      data: wishlist,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const clearWishlistController = async (req, res) => {
  try {
    const wishlist = await clearWishlist(req.user._id);

    res.status(200).json({
      success: true,
      message: "Wishlist cleared successfully",
      data: wishlist,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const checkProductInWishlistController = async (req, res) => {
  try {
    const result = await checkProductInWishlist(
      req.user._id,
      req.params.productId,
    );

    res.status(200).json({
      success: true,
      message: "Wishlist product status fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const toggleWishlistController = async (req, res) => {
  try {
    const result = await toggleWishlist(req.user._id, req.params.productId);

    res.status(200).json({
      success: true,
      message:
        result.action === "added"
          ? "Product added to wishlist successfully"
          : "Product removed from wishlist successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
