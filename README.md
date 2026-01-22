# Registration Automation with Puppeteer

Automation script for registering on Exness using Puppeteer with browser session reuse and anti-detection measures.

## Features

- ✅ **Browser Session Reuse**: Persists browser sessions to avoid re-registration
- ✅ **Anti-Detection**: Uses puppeteer-extra with stealth plugin to avoid bot detection
- ✅ **Human-like Behavior**: Random delays and human-like typing patterns
- ✅ **Rate Limit Protection**: Configurable delays between actions
- ✅ **reCAPTCHA Handling**: Manual solve option with automatic detection

## Project Structure

```
registration-automation-puppeteer/
├── src/
│   └── index.js          # Main automation script
├── config/
│   └── config.js         # Configuration settings
├── sessions/              # Browser session data (persistent)
│   └── browser-session/  # Stored browser session
├── package.json
└── README.md
```

## Installation

1. Install dependencies:
```bash
npm install
```

## Configuration

Edit `config/config.js` to customize:

- **Registration Data**: Email, password, country
- **Browser Settings**: Headless mode, viewport size
- **Delays**: Timing between actions to avoid rate limits
- **reCAPTCHA Method**: Manual or service-based solving

### Important Settings

```javascript
registration: {
  country: 'Ethiopia',
  email: 'user@example.com',  // Change this!
  password: 'YourPasswordHere' // Change this!
}
```

## Usage

### Basic Usage

```bash
npm start
```

### Manual reCAPTCHA Solving

The script is configured to wait for manual reCAPTCHA solving by default:

1. Run the script: `npm start`
2. When reCAPTCHA appears, solve it manually in the browser window
3. The script will automatically detect when it's solved and continue

### Using 2Captcha Service (Optional)

To use 2Captcha service for automatic reCAPTCHA solving:

1. Get your API key from [2Captcha](https://2captcha.com/)
2. Set environment variable:
   ```bash
   export CAPTCHA_API_KEY=your_api_key_here
   ```
3. Update `config/config.js`:
   ```javascript
   recaptcha: {
     method: '2captcha',
     apiKey: process.env.CAPTCHA_API_KEY
   }
   ```
4. Install 2captcha package (if implementing):
   ```bash
   npm install 2captcha
   ```

## Browser Session Reuse

The script uses a persistent browser session stored in `sessions/browser-session/`. This means:

- ✅ Cookies and login state are preserved between runs
- ✅ You won't need to solve reCAPTCHA every time (if cookies are valid)
- ✅ Browser fingerprint remains consistent

To start fresh, delete the `sessions/browser-session/` directory.

## Anti-Detection Features

The script includes several anti-detection measures:

1. **Stealth Plugin**: Uses `puppeteer-extra-plugin-stealth` to hide automation
2. **Realistic User Agent**: Sets a real Chrome user agent
3. **Human-like Delays**: Random delays between actions
4. **Human-like Typing**: Types with variable delays between characters
5. **Browser Fingerprint**: Consistent browser profile across sessions

## Rate Limit Protection

To avoid rate limits:

- Random delays between actions (200-800ms)
- Configurable delays after page loads, clicks, and typing
- Human-like behavior patterns

Adjust delays in `config/config.js` if needed.

## Troubleshooting

### reCAPTCHA Not Detected

If the script doesn't detect reCAPTCHA:
- Check the browser window manually
- Increase `recaptchaWait` time in config
- The script will proceed after timeout

### Button Disabled

If the continue button is disabled:
- Check that all fields are filled correctly
- Verify reCAPTCHA is solved
- Check browser console for errors

### Session Issues

If you encounter session issues:
- Delete `sessions/browser-session/` to start fresh
- Set `reuseSession: false` in config (not recommended)

## Notes

- The browser stays open after completion for manual verification
- Set `headless: false` in config to see the browser (recommended for debugging)
- Change email and password in config before running
- The script includes error handling and will log issues

## License

ISC
