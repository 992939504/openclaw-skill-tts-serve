# OpenClaw Skill: TTS Serve

🔊 Text-to-speech service for OpenClaw, supporting Azure and OpenAI API formats.

## Installation

Install via ClawHub or manually copy to your OpenClaw skills directory:

```bash
# Manual installation
cp -r . ~/.openclaw/skills/tts-serve
```

## Configuration

Add to your `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "entries": {
      "tts-serve": {
        "env": {
          "TTS_BASE_URL": "https://your-tts-api.com/v1",
          "TTS_API_KEY": "your-api-key",
          "TTS_VOICE": "zh-CN-XiaoxiaoNeural",
          "TTS_STYLE": "whispering"
        }
      }
    }
  }
}
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `TTS_BASE_URL` | No | `https://tts.363749768.xyz/v1` | TTS API base URL |
| `TTS_API_KEY` | No | `sk10086` | API key for authentication |
| `TTS_VOICE` | No | `zh-CN-XiaoxiaoNeural` | Voice name |
| `TTS_STYLE` | No | `whispering` | Style for Azure format |
| `TTS_MODEL` | No | `tts-1` | Model name |
| `TTS_TIMEOUT` | No | `120` | Request timeout in seconds |

**Note**: When `TTS_STYLE` is set, the skill uses Azure-style GET requests. Otherwise, it uses OpenAI-compatible POST requests.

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
export TTS_STYLE="whispering"

tts-serve "你好，这是一个测试。"
```

## Error Handling

- Missing required environment variables: exits with error message
- API request failure: exits with HTTP status code and error details
- Timeout: exits with timeout error message

## Output

- Default filename: `tts-output-{timestamp}.mp3` in current directory
- Custom filename: use `--output` flag
- Format: MP3 (or as returned by API)

## Acknowledgments

This project is based on [mir-xiong/tts](https://github.com/mir-xiong/tts). Thanks to the original author for the inspiration and foundational work.

## License

MIT
