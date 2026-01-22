module.exports = {
  // Base URL
  baseUrl: 'https://www.exness.com/',
  
  // Browser settings
  browser: {
    headless: false, // Set to true for headless mode
    defaultViewport: {
      width: 1920,
      height: 1080
    },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
      '--window-size=1920,1080'
    ]
  },
  
  // Session management
  session: {
    userDataDir: './sessions/browser-session', // Persistent browser session
    reuseSession: true // Reuse existing browser session
  },
  
  // Registration data
  registration: {
    country: 'Ethiopia',
    email: 'user@example.com', // Change this
    password: 'YourPasswordHere' // Change this
  },
  
  // Timing settings to avoid rate limits
  delays: {
    pageLoad: 3000, // Wait time after page load (ms)
    afterClick: 1000, // Wait time after clicking (ms)
    afterType: 500, // Wait time after typing (ms)
    recaptchaWait: 60000, // Time to wait for manual reCAPTCHA solve (ms)
    randomDelay: {
      min: 200,
      max: 800
    }
  },
  
  // reCAPTCHA handling
  recaptcha: {
    // Options: 'manual', '2captcha', 'anticaptcha'
    method: 'manual',
    // If using 2captcha service, add your API key here
    apiKey: process.env.CAPTCHA_API_KEY || ''
  }
};
