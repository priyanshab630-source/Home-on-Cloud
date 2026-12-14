const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");  
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema , reviewSchema} = require("../schema.js");
const {isLoggedIn, isOwner} = require("../middleware.js");
const {validateListings} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer")
const {storage} = require("../cloudConfig.js")
const upload = multer({storage});

//create route
router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single("listing[image]"),validateListings,wrapAsync(listingController.createListing))



router.get("/new" , isLoggedIn, listingController.renderNewForm)


// show, update , delete
router
    .route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single("listing[image]"), validateListings,wrapAsync(listingController.updateListing))
    .delete(isLoggedIn,isOwner, wrapAsync(listingController.destroyListing))


//edit route 
router.get("/:id/edit" , isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm))


module.exports = router;