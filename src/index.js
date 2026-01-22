const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const config = require('../config/config');

// Use stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

/**
 * Add random delay to mimic human behavior
 */
function randomDelay(min = config.delays.randomDelay.min, max = config.delays.randomDelay.max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * Human-like typing with random delays
 */
async function humanType(page, selector, text, options = {}) {
  await page.focus(selector);
  await randomDelay(100, 300);
  
  const delay = options.delay || 30;
  for (const char of text) {
    await page.type(selector, char, { delay });
    await randomDelay(50, 150);
  }
}

/**
 * Wait for reCAPTCHA to be solved manually
 */
async function waitForRecaptcha(page) {
  console.log('⏳ Waiting for reCAPTCHA to be solved manually...');
  console.log('Please solve the reCAPTCHA in the browser window.');
  
  try {
    // Wait for reCAPTCHA iframe to appear
    await page.waitForSelector('iframe[src*="recaptcha"]', { timeout: 10000 }).catch(() => {});
    
    // Wait for reCAPTCHA to be solved (check for success token or form submission enabled)
    // This is a simple check - you may need to adjust based on the actual implementation
    let solved = false;
    const maxWaitTime = config.delays.recaptchaWait;
    const startTime = Date.now();
    
    while (!solved && (Date.now() - startTime) < maxWaitTime) {
      // Check if continue button is enabled or if reCAPTCHA token exists
      const button = await page.$('[data-testid="continue-button"]');
      if (button) {
        const isDisabled = await page.evaluate(el => el.disabled, button);
        if (!isDisabled) {
          solved = true;
          break;
        }
      }
      
      // Check for reCAPTCHA success indicators
      const recaptchaResponse = await page.evaluate(() => {
        return document.querySelector('textarea[name="g-recaptcha-response"]')?.value || '';
      });
      
      if (recaptchaResponse && recaptchaResponse.length > 0) {
        solved = true;
        break;
      }
      
      await randomDelay(1000, 2000);
    }
    
    if (solved) {
      console.log('✅ reCAPTCHA appears to be solved!');
      await randomDelay(1000, 2000);
    } else {
      console.log('⚠️  reCAPTCHA wait timeout. Proceeding anyway...');
    }
  } catch (error) {
    console.log('⚠️  Error checking reCAPTCHA status:', error.message);
  }
}

/**
 * Main registration automation function
 */
async function registerAccount() {
  let browser = null;
  
  try {
    console.log('🚀 Starting registration automation...');
    
    // Launch browser with persistent session
    const launchOptions = {
      headless: config.browser.headless,
      defaultViewport: config.browser.defaultViewport,
      args: config.browser.args,
    };
    
    if (config.session.reuseSession) {
      launchOptions.userDataDir = config.session.userDataDir;
      console.log('📦 Using persistent browser session:', config.session.userDataDir);
    }
    
    browser = await puppeteer.launch(launchOptions);
    const page = await browser.newPage();
    
    // Set additional stealth properties
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => false,
      });
      
      // Override plugins
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5],
      });
      
      // Override languages
      Object.defineProperty(navigator, 'languages', {
        get: () => ['en-US', 'en'],
      });
    });
    
    // Set realistic user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
    
    console.log('🌐 Navigating to Exness homepage...');
    await page.goto(config.baseUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    
    await randomDelay(config.delays.pageLoad);
    
    // Click sign-up button
    console.log('👆 Clicking sign-up button...');
    await page.waitForSelector('[data-testid="button:sign-up"]', { visible: true, timeout: 10000 });
    await randomDelay(500, 1000);
    await page.click('[data-testid="button:sign-up"]');
    
    await randomDelay(config.delays.afterClick);
    
    // Wait for redirect to sign-up page
    console.log('⏳ Waiting for redirect to sign-up page...');
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
    
    // Verify we're on the sign-up page
    const currentUrl = page.url();
    console.log('📍 Current URL:', currentUrl);
    
    if (!currentUrl.includes('my.exness.com/accounts/sign-up')) {
      console.warn('⚠️  Warning: May not be on the expected sign-up page');
    }
    
    await randomDelay(config.delays.pageLoad);
    
    // Handle reCAPTCHA
    console.log('🤖 Checking for reCAPTCHA...');
    const recaptchaFrame = await page.$('iframe[src*="recaptcha"]');
    if (recaptchaFrame) {
      console.log('🔐 reCAPTCHA detected!');
      await waitForRecaptcha(page);
    } else {
      console.log('ℹ️  No reCAPTCHA detected, proceeding...');
    }
    
    // Select country from dropdown
    console.log('🌍 Selecting country:', config.registration.country);
    await page.waitForSelector('input[name="country"]', { visible: true, timeout: 10000 });
    await randomDelay(500, 1000);
    
    // Click on the input to open the dropdown
    await page.click('input[name="country"]');
    await randomDelay(300, 600);
    
    // Type country name
    await humanType(page, 'input[name="country"]', config.registration.country, { delay: 50 });
    
    // Wait for dropdown options to appear
    await page.waitForSelector('ul[role="listbox"]', { visible: true, timeout: 5000 });
    await randomDelay(500, 1000);
    
    // Press Enter to autoselect the first match
    await page.keyboard.press('Enter');
    await randomDelay(config.delays.afterClick);
    
    // Enter email
    console.log('📧 Entering email...');
    await page.waitForSelector('[data-testid="email-field"]', { visible: true, timeout: 10000 });
    await randomDelay(500, 1000);
    await humanType(page, '[data-testid="email-field"]', config.registration.email, { delay: 50 });
    await randomDelay(config.delays.afterType);
    
    // Enter password
    console.log('🔒 Entering password...');
    await page.waitForSelector('[data-testid="password-field"]', { visible: true, timeout: 10000 });
    await randomDelay(500, 1000);
    await page.focus('[data-testid="password-field"]');
    await humanType(page, '[data-testid="password-field"]', config.registration.password, { delay: 30 });
    await randomDelay(config.delays.afterType);
    
    // Click continue button
    console.log('✅ Clicking continue button...');
    await page.waitForSelector('[data-testid="continue-button"]', { visible: true, timeout: 10000 });
    await randomDelay(500, 1000);
    
    // Check if button is enabled
    const isDisabled = await page.evaluate((selector) => {
      const button = document.querySelector(selector);
      return button ? button.disabled : true;
    }, '[data-testid="continue-button"]');
    
    if (isDisabled) {
      console.warn('⚠️  Continue button is disabled. Please check if all fields are filled correctly.');
      console.log('⏳ Waiting 10 seconds for manual intervention...');
      await randomDelay(10000, 10000);
    }
    
    await page.click('[data-testid="continue-button"]');
    
    console.log('✅ Registration form submitted!');
    console.log('⏳ Waiting for next page...');
    
    // Wait a bit to see the result
    await randomDelay(3000, 5000);
    
    const finalUrl = page.url();
    console.log('📍 Final URL:', finalUrl);
    
    console.log('✅ Automation completed successfully!');
    
    // Keep browser open for a bit to see the result
    console.log('⏳ Keeping browser open for 10 seconds...');
    await randomDelay(10000, 10000);
    
  } catch (error) {
    console.error('❌ Error during automation:', error);
    throw error;
  } finally {
    // Don't close browser immediately to allow manual verification
    // Uncomment the line below if you want to auto-close
    // if (browser) await browser.close();
    
    if (browser) {
      console.log('💡 Browser will remain open. Close it manually when done.');
      // Uncomment to auto-close:
      // await browser.close();
    }
  }
}

// Run the automation
if (require.main === module) {
  registerAccount()
    .then(() => {
      console.log('✨ Script finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { registerAccount };
