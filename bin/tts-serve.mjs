#!/usr/bin/env node

/**
 * TTS Serve - Text-to-speech service supporting Azure and OpenAI API formats
 * 
 * Environment Variables:
 *   TTS_BASE_URL - TTS API base URL (required)
 *   TTS_API_KEY  - API key for authentication (required)
 *   TTS_VOICE    - Voice name (default: alloy)
 *   TTS_STYLE    - Style for Azure format (optional)
 *   TTS_MODEL    - Model name (default: tts-1)
 *   TTS_TIMEOUT  - Request timeout in seconds (default: 30)
 * 
 * Usage:
 *   tts-serve "Your text here"
 *   tts-serve "Your text here" --output /path/to/output.mp3
 */

import { writeFileSync, existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  let text = "";
  let output = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--output" || args[i] === "-o") {
      output = args[++i];
    } else if (!args[i].startsWith("-")) {
      text = args[i];
    }
  }

  return { text, output };
}

// Get configuration from environment variables
// Default values are from the existing TTS config (Azure format)
function getConfig() {
  const baseUrl = process.env.TTS_BASE_URL || "https://tts.363749768.xyz/v1";
  const apiKey = process.env.TTS_API_KEY || "sk10086";
  const voice = process.env.TTS_VOICE || "zh-CN-XiaoxiaoNeural";
  const style = process.env.TTS_STYLE || "whispering";
  const model = process.env.TTS_MODEL || "tts-1";
  const timeout = parseInt(process.env.TTS_TIMEOUT || "120", 10) * 1000;

  return { baseUrl, apiKey, voice, style, model, timeout };
}

// Validate configuration
function validateConfig(config) {
  const errors = [];

  if (!config.baseUrl) {
    errors.push("TTS_BASE_URL environment variable is required");
  }
  if (!config.apiKey) {
    errors.push("TTS_API_KEY environment variable is required");
  }

  return errors;
}

// Generate default output filename
function generateOutputFilename() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  return `tts-output-${timestamp}.mp3`;
}

// Determine API format based on style parameter
function getApiFormat(style, baseUrl) {
  // If style is set, use Azure GET format
  if (style) {
    return "azure";
  }
  // Otherwise use OpenAI POST format
  return "openai";
}

// Make OpenAI-compatible POST request
async function openaiRequest(config, text) {
  const url = `${config.baseUrl}/audio/speech`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      input: text,
      voice: config.voice,
      response_format: "mp3",
    }),
    signal: AbortSignal.timeout(config.timeout),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
  }

  return response.arrayBuffer();
}

// Make Azure-compatible GET request
async function azureRequest(config, text) {
  // Remove /v1 suffix for Azure format
  const baseUrl = config.baseUrl.replace(/\/v1$/, "");
  const encodedText = encodeURIComponent(text);
  const url = `${baseUrl}/tts?api_key=${config.apiKey}&t=${encodedText}&v=${config.voice}&s=${config.style}`;

  const response = await fetch(url, {
    method: "GET",
    signal: AbortSignal.timeout(config.timeout),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Azure API error (${response.status}): ${errorText}`);
  }

  return response.arrayBuffer();
}

// Main function
async function main() {
  const { text, output } = parseArgs();
  const config = getConfig();

  // Validate input
  if (!text) {
    console.error("Error: Text argument is required");
    console.error("Usage: tts-serve \"Your text here\" [--output path]");
    process.exit(1);
  }

  // Validate configuration
  const errors = validateConfig(config);
  if (errors.length > 0) {
    console.error("Configuration errors:");
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  // Determine output path
  const outputPath = output || generateOutputFilename();

  try {
    console.error(`TTS Request:`);
    console.error(`  Format: ${config.style ? "Azure" : "OpenAI"}`);
    console.error(`  Voice: ${config.voice}`);
    console.error(`  Model: ${config.model}`);
    if (config.style) {
      console.error(`  Style: ${config.style}`);
    }
    console.error(`  Timeout: ${config.timeout / 1000}s`);
    console.error(`  Output: ${outputPath}`);

    // Make API request
    const apiFormat = getApiFormat(config.style, config.baseUrl);
    let audioBuffer;

    if (apiFormat === "azure") {
      audioBuffer = await azureRequest(config, text);
    } else {
      audioBuffer = await openaiRequest(config, text);
    }

    // Ensure output directory exists
    const outputDir = dirname(outputPath);
    if (outputDir && outputDir !== "." && !existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    // Write audio file
    writeFileSync(outputPath, Buffer.from(audioBuffer));
    console.error(`Success: Audio saved to ${outputPath}`);

    // Output the file path for further processing
    console.log(outputPath);

  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      console.error(`Error: Request timed out after ${config.timeout / 1000} seconds`);
    } else {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }
}

main();
