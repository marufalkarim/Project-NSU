const axios = require('axios');

async function generateDescriptionFromImage(imagePath){
  // If OPENAI_API_KEY is set, we can call an AI Image Captioning endpoint
  // For simplicity we'll implement a stub. If OPENAI_API_KEY exists, this is a placeholder curl to the OpenAI Image Captioning API (not actual code)

  if(process.env.OPENAI_API_KEY){
    // NOTE: Implement proper OpenAI calls here. For now, return a placeholder.
    // Example: call OpenAI Vision + Chat API once available.
    return `Auto-generated description (stub) for ${imagePath}`;
  }

  return `Auto-generated description (stub) for ${imagePath}`;
}

module.exports = { generateDescriptionFromImage };
