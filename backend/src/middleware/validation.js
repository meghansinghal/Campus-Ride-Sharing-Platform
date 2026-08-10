const Joi = require('joi');

const registerValidation = (req, res, next) => {
  const schema = Joi.object({
    university_email: Joi.string()
      .email()
      .required()
      .pattern(/@(student\.)?(university\.edu|college\.edu)$/),
    password: Joi.string()
      .min(8)
      .required()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    full_name: Joi.string().min(2).max(100).required(),
    phone_number: Joi.string().pattern(/^\+?[\d\s-]{10,}$/),
    university_id: Joi.string().alphanum().max(20)
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: error.details[0].message 
    });
  }
  
  next();
};

const loginValidation = (req, res, next) => {
  const schema = Joi.object({
    university_email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: error.details[0].message 
    });
  }
  
  next();
};

// Add to src/middleware/validation.js
const profileUpdateValidation = (req, res, next) => {
  const schema = Joi.object({
    full_name: Joi.string().min(2).max(100),
    phone_number: Joi.string().pattern(/^\+?[\d\s-]{10,}$/),
    university_id: Joi.string().alphanum().max(20).allow('')
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: error.details[0].message 
    });
  }
  
  next();
};

// Export BOTH functions
module.exports = { registerValidation, loginValidation, profileUpdateValidation };