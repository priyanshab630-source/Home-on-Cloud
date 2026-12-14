const Joi = require("joi");

// module.exports.listingSchema = Joi.object({
//     listing : Joi.object({
//         title : Joi.string().required(),
//         description : Joi.string().required(),
//         location : Joi.string().required(),
//         country : Joi.string().required(),
//         price : Joi.number().required().min(0),
//         image : Joi.string().allow("", null),
//     }).required(),
// });


module.exports.listingSchema = Joi.object({
    listing : Joi.object({
        title : Joi.string().required().trim().min(1),
        description : Joi.string().required().trim().min(1),
        location : Joi.string().required().trim().min(1),
        country : Joi.string().required().trim().min(1),
        price : Joi.number().required().min(0),
        image : Joi.string().allow("", null),
    }).required(),
});


module.exports.reviewSchema = Joi.object({
    review : Joi.object({
        comment : Joi.string().required().trim().min(1),
        rating : Joi.number().required().min(1).max(5),
    }).required(),
});