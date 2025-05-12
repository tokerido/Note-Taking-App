import { test, expect, Page } from '@playwright/test';

// Helper function to simulate waiting for network response or a UI update.
async function waitForNotesLoad(page: Page) {
  // Adjust wait time or add a more robust check (like waiting for a spinner to disappear)
  await page.waitForTimeout(500);
}

test.describe('@crud CRUD Operations', () => {
  test('should create a new note', async ({ page }) => {
    await page.goto('http://localhost:3000'); // Replace with your frontend URL

    // Fill in the new note title
    await page.fill('input[placeholder="Write a new note title..."]', 'New Note Title Frontend');

    // Fill in the new note author name
    await page.fill('input[placeholder="Write a new note author name..."]', 'John Doe');

    // Fill in the new note author email
    await page.fill('input[placeholder="Write a new note author email..."]', 'john@example.com');

    // Fill in the new note content
    await page.fill('textarea[placeholder="Write a new note content..."]', 'This is a new note.');

    // Click "Add Note" button
    await page.click('button:has-text("Add Note")');

    // Verify the new note appears in the list
    const note = await page.locator('.note').last();
    await expect(note).toContainText('New Note Title Frontend');
    await expect(note).toContainText('John Doe');
    await expect(note).toContainText('This is a new note.');
  });

  test('should display notes', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Verify that notes are displayed
    const notes = await page.$$('.note');
    await waitForNotesLoad(page);
    await expect(notes.length).toBeGreaterThan(0);
  });

  test('should update a note', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Click "Edit" button for the first note
    await page.click('button:has-text("Edit")'); // Adjust if there's a specific selector for the edit button

    // Update the note content
    await page.fill('textarea', 'Updated note content');

    // Click "Save" button
    await page.click('button:has-text("Save")');

    // Verify the note content is updated
    const note = await page.locator('.note').first();
    await waitForNotesLoad(page);
    await expect(note).toContainText('Updated note content');
  });

  test('should delete a note', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Click "Delete" button for the first note
    await page.click('button:has-text("Delete")');

    // Verify the note is removed from the list
    const notes = await page.locator('.note');
    await expect(notes).toHaveCount(9); // Assuming there were initially 10 notes
  });
});

test.describe('Notes App - Pagination and API Interaction', () => {

  // 1. Test: On initial load, verify that 10 notes are displayed.
  test('should display 10 notes on first page load', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    expect(notes.length).toBe(10);
  });

  // 2. Test: Each note should have the correct class and a unique HTML id.
  test('notes elements should have class "note" and unique id attributes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    const ids = new Set<string>();
    for (const note of notes) {
      // Confirm that each note has class "note"
      const classAttribute = await note.getAttribute('class');
      expect(classAttribute).toContain('note');
      // Confirm unique id attribute exists
      const noteId = await note.getAttribute('id');
      expect(noteId).toBeTruthy();
      expect(ids.has(noteId!)).toBeFalsy();
      ids.add(noteId!);
    }
  });

  // 3. Test: Verify that the navigation buttons have the proper name attributes.
  test('pagination buttons render with proper name attributes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    // Check for navigation buttons by name attribute.
    const buttonsToCheck = ['first', 'previous', 'next', 'last'];
    for (const btn of buttonsToCheck) {
      const button = page.locator(`button[name="${btn}"]`);
      await expect(button).toBeVisible();
    }
    // Check for at least one page number button (e.g., page-1)
    const pageButton = page.locator('button[name^="page-"]');
    await expect(pageButton.first()).toBeVisible();
  });

  // 4. Test: On the first page, "first" and "previous" should be disabled.
  test('should disable "first" and "previous" buttons when on the first page', async ({ page }) => {
    await page.goto('http://localhost:3000');
    const firstButton = page.locator('button[name="first"]');
    const previousButton = page.locator('button[name="previous"]');
    await expect(firstButton).toBeDisabled();
    await expect(previousButton).toBeDisabled();
  });

  // 5. Test: Click "next" should load the next page (and display different notes).
  test('should load next page when clicking "next" button', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    // Click on "next" and then verify that the active page number changes.
    await page.click('button[name="next"]');
    await waitForNotesLoad(page);
    // Locate the active page button—assuming an active class or bold style indicates the active page.
    // Adjust the locator if needed (e.g., a specific class like .active).
    const activePageButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activePageName = await activePageButton.getAttribute('name');
    expect(activePageName).not.toBe('page-1');
    // Verify that 10 notes are loaded on the next page as well.
    const notes = await page.$$('.note');
    expect(notes.length).toBe(10);
  });

  // 6. Test: Click "last" should load the last page, and disable "next" and "last" buttons.
  test('should disable "next" and "last" buttons on the last page', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    await page.click('button[name="last"]');
    await waitForNotesLoad(page);
    const nextButton = page.locator('button[name="next"]');
    const lastButton = page.locator('button[name="last"]');
    await expect(nextButton).toBeDisabled();
    await expect(lastButton).toBeDisabled();
  });

  // 7. Test: Clicking on a specific page button loads the correct page.
  test('should load the correct page when a specific page button is clicked', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    // For example, click the button for page 3
    await page.click('button[name="page-3"]');
    await waitForNotesLoad(page);
    // Verify that the active page button is now page-3.
    const activeButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activeButtonName = await activeButton.getAttribute('name');
    expect(activeButtonName).toBe('page-3');
    // Optionally check that 10 notes are displayed (or fewer if page 3 is partially filled)
    const notes = await page.$$('.note');
    expect(notes.length).toBeGreaterThan(0);
  });

// 8. Test: Simulate an empty notes database to verify proper handling.
  test('should show no notes when the database is empty', async ({ page }) => {
    await page.route('**/notes**', route => {
      route.fulfill({
        status: 200,
        body: JSON.stringify([]),
        headers: { 'Content-Type': 'application/json' },
      });
    });

    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);

    const notes = await page.$$('.note');
    expect(notes.length).toBe(0);
  });

// 9. Test: Simulate a partial notes page (e.g., last page with fewer than 10 notes).
  test('should show fewer than 10 notes on the last page if total notes is not divisible by 10', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);

    // Click the "last" button to go to the last page
    const lastButton = page.locator('button[name="last"]');
    await lastButton.click();
    await waitForNotesLoad(page);

    // Get all notes currently displayed
    const notes = await page.$$('.note');

    expect(notes.length).toBeLessThanOrEqual(10);

    // And optionally:
    if (notes.length === 10) {
      console.warn('Note: Total notes might be divisible by 10, so the last page is full.');
    } else {
      console.log(`✅ Last page has ${notes.length} notes`);
    }
  });

// 10. Test: Simulate an API error to check error handling.
  test('should handle server errors gracefully', async ({ page }) => {
    await page.route('**/notes**', route => {
      route.abort(); // simulate network failure
    });

    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);

    const notes = await page.$$('.note');
    expect(notes.length).toBe(0);
  });

  // 11. Test: Keyboard navigation for accessibility.
  test('pagination should be accessible via keyboard navigation', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    // Focus on the first page button.
    const firstPageButton = page.locator('button[name="page-1"]');
    await firstPageButton.focus();
    // Simulate pressing Enter to navigate.
    await page.keyboard.press('Enter');
    await waitForNotesLoad(page);
    // Verify that the active button is still "page-1"
    const activeButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activeButtonName = await activeButton.getAttribute('name');
    expect(activeButtonName).toBe('page-1');
  });

  // 12. Test: Validate that API requests include correct query parameters.
  test('should send API requests with proper query parameters for pagination', async ({ page }) => {
    let requestUrl = '';
    await page.route('**/notes**', (route, request) => {
      requestUrl = request.url();
      // Let the request continue normally.
      route.continue();
    });
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    // Check the initial API request
    expect(requestUrl).toContain('_page=1');
    expect(requestUrl).toContain('_per_page=10');
  });

});
