import asyncio
from playwright import async_api
from playwright.async_api import expect

async def run_test():
    pw = None
    browser = None
    context = None
    
    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()
        
        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",         # Set the browser window size
                "--disable-dev-shm-usage",        # Avoid using /dev/shm which can cause issues in containers
                "--ipc=host",                     # Use host-level IPC for better stability
                "--single-process"                # Run the browser in a single process mode
            ],
        )
        
        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        context.set_default_timeout(5000)
        
        # Open a new page in the browser context
        page = await context.new_page()
        
        # Navigate to your target URL and wait until the network request is committed
        await page.goto("http://localhost:3000/", wait_until="commit", timeout=10000)
        
        # Wait for the main page to reach DOMContentLoaded state (optional for stability)
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=3000)
        except async_api.Error:
            pass
        
        # Iterate through all iframes and wait for them to load as well
        for frame in page.frames:
            try:
                await frame.wait_for_load_state("domcontentloaded", timeout=3000)
            except async_api.Error:
                pass
        
        # Interact with the page elements to simulate user flow
        # -> Navigate to the Register page by clicking the Sign Up for Free link
        frame = context.pages[-1]
        # Click on 'Sign Up for Free' link to go to Register page
        elem = frame.locator('xpath=html/body/div[2]/main/div[3]/div/a').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # -> Fill in valid user details: first name, last name, email, phone number, password, address, and address type
        frame = context.pages[-1]
        # Fill in First Name
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('mase')
        

        frame = context.pages[-1]
        # Fill in Last Name
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div/div[2]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('mase')
        

        frame = context.pages[-1]
        # Fill in Email Address
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[2]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('mase@mase.com')
        

        frame = context.pages[-1]
        # Fill in Phone Number
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[3]/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('12345678')
        

        frame = context.pages[-1]
        # Fill in Password
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[4]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('12345678')
        

        frame = context.pages[-1]
        # Fill in Street Address
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[5]/div/div/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('123 Main St')
        

        frame = context.pages[-1]
        # Fill in House Number
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[5]/div/div/div[2]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('1')
        

        frame = context.pages[-1]
        # Fill in City
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div[5]/div/div[2]/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('New York')
        

        # -> Correct the First Name field to a valid input and submit the registration form
        frame = context.pages[-1]
        # Correct First Name to valid input with capital M
        elem = frame.locator('xpath=html/body/div[2]/div/form/div/div/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('Mase')
        

        frame = context.pages[-1]
        # Click Create Account button to submit the registration form
        elem = frame.locator('xpath=html/body/div[2]/div/form/button').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # -> Try changing the First Name to a simpler lowercase value 'john' and submit the form again to test if validation error clears
        frame = context.pages[-1]
        # Change First Name to lowercase 'john' to test validation
        elem = frame.locator('xpath=html/body/div[2]/div/form/div[2]/div/div/input').nth(0)
        await page.wait_for_timeout(3000); await elem.fill('john')
        

        frame = context.pages[-1]
        # Click Create Account button to submit the form again
        elem = frame.locator('xpath=html/body/div[2]/div/form/button').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # --> Assertions to verify final state
        frame = context.pages[-1]
        try:
            await expect(frame.locator('text=Registration Completed Successfully').first).to_be_visible(timeout=3000)
        except AssertionError:
            raise AssertionError("Test case failed: User registration did not succeed as expected. The registration success message was not displayed, and the user may not have been redirected or received a JWT token.")
        await asyncio.sleep(5)
    
    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()
            
asyncio.run(run_test())
    