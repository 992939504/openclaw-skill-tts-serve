---
name: tts-serve
description: Text-to-speech service supporting Azure and OpenAI API formats.
metadata:
  {
    "openclaw":
      {
        "emoji": "🔊",
        "requires": { "env": ["TTS_BASE_URL", "TTS_API_KEY"] },
        "primaryEnv": "TTS_API_KEY",
      },
  }
---

# tts-serve

Convert text to speech using Azure or OpenAI compatible APIs.

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `TTS_BASE_URL` | No | `https://tts.363749768.xyz/v1` | TTS API base URL |
| `TTS_API_KEY` | No | `sk10086` | API key for authentication |
| `TTS_VOICE` | No | `zh-CN-XiaoxiaoNeural` | Voice name |
| `TTS_STYLE` | No | `whispering` | Style for Azure format |
| `TTS_MODEL` | No | `tts-1` | Model name |
| `TTS_TIMEOUT` | No | `120` | Request timeout in seconds |

默认使用 Azure 格式（因为有 `TTS_STYLE` 默认值）。

## Usage

```bash
# Basic usage (outputs to tts-output-{timestamp}.mp3)
tts-serve "Your text here"

# Specify output path
tts-serve "Your text here" --output /path/to/output.mp3
```

## Supported API Formats

### OpenAI Format

When `TTS_BASE_URL` ends with `/v1` and no `TTS_STYLE` is set:

```
POST {TTS_BASE_URL}/audio/speech
```

Request body:
```json
{
  "model": "tts-1",
  "input": "Your text",
  "voice": "alloy"
}
```

### Azure Compatible Format

When `TTS_STYLE` is set, uses Azure-style GET request:

```
GET {baseUrl}/tts?api_key={key}&t={text}&v={voice}&s={style}
```

## Examples

### OpenAI Compatible Endpoint

```bash
export TTS_BASE_URL="https://api.openai.com/v1"
export TTS_API_KEY="sk-xxxx"
export TTS_VOICE="alloy"
export TTS_MODEL="tts-1"

tts-serve "Hello, this is a test."
```

### Azure TTS Endpoint

```bash
export TTS_BASE_URL="https://your-azure-proxy.com/v1"
export TTS_API_KEY="your-key"
export TTS_VOICE="zh-CN-XiaoxiaoNeural"
export TTS_STYLE="whisper"

tts-serve "你好，这是一个测试。"
```

### Custom Endpoint (like daiju)

```bash
export TTS_BASE_URL="https://api.daiju.live/v1"
export TTS_API_KEY="sk-xxxx"
export TTS_VOICE="zh-CN-XiaoxiaoNeural"
export TTS_STYLE="whisper"
export TTS_TIMEOUT="60"

tts-serve "你好世界" --output ./hello.mp3
```

## Error Handling

- Missing required environment variables: exits with error message
- API request failure: exits with HTTP status code and error details
- Timeout: exits with timeout error message

## Output

- Default filename: `tts-output-{timestamp}.mp3` in current directory
- Custom filename: use `--output` flag
- Format: MP3 (or as returned by API)
