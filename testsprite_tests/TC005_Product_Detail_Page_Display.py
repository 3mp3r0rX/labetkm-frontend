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
        # -> Select the first product from the listing to view its detail page.
        frame = context.pages[-1]
        # Click on the first product link 'Mechanical Gaming Keyboard RGB' to view its details
        elem = frame.locator('xpath=html/body/div[2]/main/div[2]/div[3]/div[5]/a').nth(0)
        await page.wait_for_timeout(3000); await elem.click(timeout=5000)
        

        # --> Assertions to verify final state
        frame = context.pages[-1]
        await expect(frame.locator('text=Mechanical Gaming Keyboard RGB').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Professional gaming keyboard with Cherry MX switches, customizable RGB backlighting, programmable macro keys, and detachable wrist rest.').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=$149.99').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=In Stock').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Add to Cart').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=SKU').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=ELEC-KBD-MEC-003').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=ID').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=prod_ELEC-KBD-MEC-003').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Categories').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Electronics').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Version').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=0').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=Expiry Date').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=2028-03-10').first).to_be_visible(timeout=30000)
        await expect(frame.locator('text=No reviews yet. Be the first to review this product!').first).to_be_visible(timeout=30000)
        await asyncio.sleep(5)
    
    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()
            
asyncio.run(run_test())
    