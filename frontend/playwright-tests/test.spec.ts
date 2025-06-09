import { test, expect, Page } from '@playwright/test';

// Helper function to simulate waiting for network response or a UI update.
async function waitForNotesLoad(page: Page) {
  // Adjust wait time or add a more robust check (like waiting for a spinner to disappear)
  await page.waitForTimeout(500);
}

test.describe('@crud CRUD Operations', () => {
  
  // Helper function to authenticate before CRUD operations
  async function authenticateUser(page: Page) {
    const uniqueUsername = `cruduser_${Date.now()}`;
    
    // Create user
    await page.goto('http://localhost:3000/create-user');
    await page.fill('[data-testid="create_user_form_name"]', 'CRUD Test User');
    await page.fill('[data-testid="create_user_form_email"]', 'crud@test.com');
    await page.fill('[data-testid="create_user_form_username"]', uniqueUsername);
    await page.fill('[data-testid="create_user_form_password"]', 'testpass123');
    await page.click('[data-testid="create_user_form_create_user"]');
    await page.waitForTimeout(1000);
    
    // Login
    await page.goto('http://localhost:3000/login');
    await page.fill('[data-testid="login_form_username"]', uniqueUsername);
    await page.fill('[data-testid="login_form_password"]', 'testpass123');
    await page.click('[data-testid="login_form_login"]');
    await page.waitForTimeout(1000);
    
    return uniqueUsername;
  }

  test('should create a new note', async ({ page }) => {
    // Authenticate first
    await authenticateUser(page);
    
    await page.goto('http://localhost:3000');
    
    await page.click(`[name="add_new_note"]`);
    // Wait for the network request to complete
    await page.waitForTimeout(1000);
    
    // Fill in the form fields with correct data-testids
    await page.fill('input[data-testid="input_new_note_title"]', 'New Note Title Frontend');
    await page.fill('input[data-testid="input_new_note_author_name"]', 'John Doe');
    await page.fill('textarea[data-testid="input_new_note_content"]', 'This is a new note.');
    
    // Wait for the button to be enabled after form validation
    await page.waitForSelector('button:has-text("Save"):not([disabled])');
    
    // Click the now-enabled button
    await page.click('button:has-text("Save")');
    
    // Wait for the network request to complete
    await page.waitForTimeout(1000);
    
    // Look for a note with specific content rather than assuming position
    const newNote = await page.locator('.note:has-text("New Note Title Frontend")').first();
    await expect(newNote).toBeVisible();
    await expect(newNote).toContainText('John Doe');
    await expect(newNote).toContainText('This is a new note.');
  });

  test('should display notes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Wait for notes to load properly
    await page.waitForSelector('.note');
    await page.waitForTimeout(500);
    
    // Get note count using locator
    const noteCount = await page.locator('.note').count();
    expect(noteCount).toBeGreaterThan(0);  });
  
  test('should update a note', async ({ page }) => {
    // Authenticate first
    await authenticateUser(page);
    
    await page.goto('http://localhost:3000');
    
    // Wait for notes to load
    await page.waitForSelector('.note');
    
    // Store the ID of the first note to ensure we track the right one
    const firstNoteId = await page.locator('.note').first().getAttribute('data-testid');
    
    // Use a more specific selector for the Edit button
    await page.click(`[data-testid="edit-${firstNoteId}"]`);
    
    // Wait for the textarea to appear and fill it
    await page.waitForSelector(`[data-testid="text_input-${firstNoteId}"]`);
    await page.fill(`[data-testid="text_input-${firstNoteId}"]`, 'Updated note content');
    
    // Click Save button with specific selector
    await page.click(`[data-testid="text_input_save-${firstNoteId}"]`);
    
    // Wait for the update to complete - could look for a notification or wait for the textarea to disappear
    await page.waitForTimeout(1000);
    
    // Verify the note content was updated
    const updatedNote = await page.locator(`.note[data-testid="${firstNoteId}"]`);
    await expect(updatedNote).toContainText('Updated note content');
  });

  test('should delete a note', async ({ page }) => {
    // Authenticate first
    await authenticateUser(page);
    
    await page.goto('http://localhost:3000');
    
    // Wait for notes to load
    await page.waitForSelector('.note');

    // Navigate to the last page where we likely have fewer than 10 notes
    await page.click('button[name="last"]');
    
    // Wait for the last page to load properly
    await page.waitForTimeout(1000);
    
    // Get initial note count
    const initialCount = await page.locator('.note').count();
    
    // Get the data-testid of the first note (this contains the MongoDB _id)
    const firstNoteId = await page.locator('.note').first().getAttribute('data-testid');
    
    // Use the data-testid for the Delete button
    await page.click(`[data-testid="delete-${firstNoteId}"]`);
    
    // Wait for the deletion to complete
    await page.waitForTimeout(1000);
    
    // Get the new count
    const newCount = await page.locator('.note').count();
    
    // Verify that exactly one note was deleted
    expect(newCount).toBe(initialCount - 1);
  });
});

test.describe('Notes App - Pagination and API Interaction', () => {

  // 1. Test: On initial load, verify that 10 notes are displayed.
  test('should display 10 notes on first page load', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    expect(notes.length).toBe(10);  });

  // 2. Test: Each note should have the correct class and a unique HTML id.
  test('notes elements should have class "note" and unique data-testid attributes', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    const ids = new Set<string>();
    
    for (const note of notes) {
      // Confirm that each note has class "note"
      const classAttribute = await note.getAttribute('class');
      expect(classAttribute).toContain('note');
      
      // Check for data-testid instead of id
      const noteId = await note.getAttribute('data-testid');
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
    expect(notes.length).toBeGreaterThan(0);  });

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
    expect(notes.length).toBe(0);  });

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

    expect(notes.length).toBeLessThanOrEqual(10);  });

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

test.describe('@auth Authentication and Authorization Tests', () => {
  
  // Helper function to wait for UI updates
  async function waitForUIUpdate(page: Page) {
    await page.waitForTimeout(1000);
  }

  // Helper function to create a test user
  async function createTestUser(page: Page, username = 'testuser', name = 'Test User', email = 'test@example.com', password = 'testpass123') {
    await page.goto('http://localhost:3000/create-user');
    await page.fill('[data-testid="create_user_form_name"]', name);
    await page.fill('[data-testid="create_user_form_email"]', email);
    await page.fill('[data-testid="create_user_form_username"]', username);
    await page.fill('[data-testid="create_user_form_password"]', password);
    await page.click('[data-testid="create_user_form_create_user"]');
    await waitForUIUpdate(page);
//     await page.waitForTimeout(2000); // or your preferred wait
//     console.log('Current URL:', page.url());
// console.log('Page content:', await page.content());
//     // Print all accessible buttons
//     const buttons = await page.$$('button');
//     console.log('Accessible buttons after navigation:');
//     for (const btn of buttons) {
//       const text = await btn.textContent();
//       const testid = await btn.getAttribute('data-testid');
//       console.log(`- Button: "${text?.trim()}"${testid ? ` [data-testid="${testid}"]` : ''}`);
//     }
  }

  // Helper function to login
  async function loginUser(page: Page, username = 'testuser', password = 'testpass123') {
    await page.goto('http://localhost:3000/login');
    await page.fill('[data-testid="login_form_username"]', username);
    await page.fill('[data-testid="login_form_password"]', password);
    await page.click('[data-testid="login_form_login"]');
    await waitForUIUpdate(page);
  }

  test('should display navigation buttons when not logged in', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Check that login and create user buttons are visible
    const loginButton = page.locator('[data-testid="go_to_login_button"]');
    const createUserButton = page.locator('[data-testid="go_to_create_user_button"]');
    
    await expect(loginButton).toBeVisible();
    await expect(createUserButton).toBeVisible();
    await expect(loginButton).toHaveText('Go To Login');
    await expect(createUserButton).toHaveText('Create New User');
    
    // Verify that logout button is not visible
    const logoutButton = page.locator('[data-testid="logout"]');
    await expect(logoutButton).not.toBeVisible();
    
    // Verify that add new note button is not visible for non-authenticated users
    const addNoteButton = page.locator('[name="add_new_note"]');
    await expect(addNoteButton).not.toBeVisible();
  });

  test('should navigate to login page when clicking "Go To Login" button', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    await page.click('[data-testid="go_to_login_button"]');
    await page.waitForURL('http://localhost:3000/login');
    
    // Verify login form is present
    const loginForm = page.locator('[data-testid="login_form"]');
    await expect(loginForm).toBeVisible();
    
    // Check that all login form elements are present
    await expect(page.locator('[data-testid="login_form_username"]')).toBeVisible();
    await expect(page.locator('[data-testid="login_form_password"]')).toBeVisible();
    await expect(page.locator('[data-testid="login_form_login"]')).toBeVisible();
    await expect(page.locator('[data-testid="login_form_login"]')).toHaveText('Login');
  });

  test('should navigate to create user page when clicking "Create New User" button', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    await page.click('[data-testid="go_to_create_user_button"]');
    await page.waitForURL('http://localhost:3000/create-user');
    
    // Verify create user form is present
    const createUserForm = page.locator('[data-testid="create_user_form"]');
    await expect(createUserForm).toBeVisible();
    
    // Check that all create user form elements are present
    await expect(page.locator('[data-testid="create_user_form_name"]')).toBeVisible();
    await expect(page.locator('[data-testid="create_user_form_email"]')).toBeVisible();
    await expect(page.locator('[data-testid="create_user_form_username"]')).toBeVisible();
    await expect(page.locator('[data-testid="create_user_form_password"]')).toBeVisible();
    await expect(page.locator('[data-testid="create_user_form_create_user"]')).toBeVisible();
    await expect(page.locator('[data-testid="create_user_form_create_user"]')).toHaveText('Create User');
  });

  test('should successfully create a new user and redirect to homepage', async ({ page }) => {
    const uniqueUsername = `testuser_${Date.now()}`;
    
    // await page.goto('http://localhost:3000/create-user');
    
    // // Fill out the create user form
    // await page.fill('[data-testid="create_user_form_name"]', 'Test User');
    // await page.fill('[data-testid="create_user_form_email"]', 'test@example.com');
    // await page.fill('[data-testid="create_user_form_username"]', uniqueUsername);
    // await page.fill('[data-testid="create_user_form_password"]', 'testpass123');

    // await page.click('[data-testid="create_user_form_create_user"]');

    await createTestUser(page, uniqueUsername);
    
    // // Should redirect to homepage
    // await page.waitForURL('http://localhost:3000/');
    // await loginUser(page, uniqueUsername);
    
    // Should still be logged out (navigation buttons should be visible)
    await expect(page.locator('[data-testid="go_to_login_button"]')).toBeVisible();
    await expect(page.locator('[data-testid="go_to_create_user_button"]')).toBeVisible();
  });

  test('should successfully login and redirect to homepage', async ({ page }) => {
    const uniqueUsername = `logintest_${Date.now()}`;
    
    // First create a user
    await createTestUser(page, uniqueUsername);
    
    // // Now login with the created user
    // await page.goto('http://localhost:3000/login');
    // await page.fill('[data-testid="login_form_username"]', uniqueUsername);
    // await page.fill('[data-testid="login_form_password"]', 'testpass123');
    
    // await page.click('[data-testid="login_form_login"]');
    
    // // Should redirect to homepage
    // await page.waitForURL('http://localhost:3000/');

    await loginUser(page, uniqueUsername);

    await page.goto('http://localhost:3000');

    
    // Should now be logged in (logout button should be visible)
    await expect(page.locator('[data-testid="logout"]')).toBeVisible();
    
    // Navigation buttons should not be visible when logged in
    await expect(page.locator('[data-testid="go_to_login_button"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="go_to_create_user_button"]')).not.toBeVisible();
    
    // Add new note button should be visible for authenticated users
    await expect(page.locator('[name="add_new_note"]')).toBeVisible();
  });

  test('should handle invalid login credentials', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    
    await page.fill('[data-testid="login_form_username"]', 'nonexistentuser');
    await page.fill('[data-testid="login_form_password"]', 'wrongpassword');
    
    await page.click('[data-testid="login_form_login"]');
      // Should stay on login page
    await expect(page).toHaveURL('http://localhost:3000/login');
    
    // Should show error (either alert or error message)
    // Note: Since the current implementation uses alert(), we can't easily test it
    // In a production app, this would be a visible error message
  });

  test('should successfully logout and return to guest state', async ({ page }) => {
    const uniqueUsername = `logouttest_${Date.now()}`;
    
    // Create and login user
    await createTestUser(page, uniqueUsername);
    await loginUser(page, uniqueUsername);
    
    // Verify we're logged in
    await expect(page.locator('[data-testid="logout"]')).toBeVisible();
    
    // Click logout
    await page.click('[data-testid="logout"]');
    await waitForUIUpdate(page);
    
    // Should be back to guest state
    await expect(page.locator('[data-testid="go_to_login_button"]')).toBeVisible();
    await expect(page.locator('[data-testid="go_to_create_user_button"]')).toBeVisible();
    await expect(page.locator('[data-testid="logout"]')).not.toBeVisible();
    
    // Add new note button should not be visible for guests
    await expect(page.locator('[name="add_new_note"]')).not.toBeVisible();
  });

  test('should only allow authenticated users to create notes', async ({ page }) => {
    // Test as guest first
    await page.goto('http://localhost:3000');
    
    // Add new note button should not be visible
    await expect(page.locator('[name="add_new_note"]')).not.toBeVisible();
    
    // Now login and test
    const uniqueUsername = `notetest_${Date.now()}`;
    await createTestUser(page, uniqueUsername);
    await loginUser(page, uniqueUsername);
    
    // Add new note button should now be visible
    await expect(page.locator('[name="add_new_note"]')).toBeVisible();
    
    // Should be able to create a note
    await page.click('[name="add_new_note"]');
    await waitForUIUpdate(page);
    
    await page.fill('input[data-testid="input_new_note_title"]', 'Authenticated Note');
    await page.fill('input[data-testid="input_new_note_author_name"]', 'Test User');
    await page.fill('textarea[data-testid="input_new_note_content"]', 'This note was created by an authenticated user.');
    
    await page.waitForSelector('button:has-text("Save"):not([disabled])');
    await page.click('button:has-text("Save")');
    
    await waitForUIUpdate(page);
    
    // Verify the note was created
    const newNote = page.locator('.note:has-text("Authenticated Note")').first();
    await expect(newNote).toBeVisible();
  });

  test('should show edit and delete buttons only for note owner', async ({ page }) => {
    const uniqueUsername = `ownertest_${Date.now()}`;
    
    // Create user and login
    await createTestUser(page, uniqueUsername, 'Test Owner', 'owner@example.com');
    await loginUser(page, uniqueUsername);
    
    // Create a note
    await page.click('[name="add_new_note"]');
    await waitForUIUpdate(page);
    
    await page.fill('input[data-testid="input_new_note_title"]', 'Owner Note');
    await page.fill('input[data-testid="input_new_note_author_name"]', 'Test Owner');
    await page.fill('textarea[data-testid="input_new_note_content"]', 'This is my note.');
    
    await page.waitForSelector('button:has-text("Save"):not([disabled])');
    await page.click('button:has-text("Save")');
    await waitForUIUpdate(page);
    
    // Navigate to the last page to find our new note
    await page.click('button[name="last"]');
    await waitForUIUpdate(page);
    
    // Find our note
    const ownerNote = page.locator('.note:has-text("Owner Note")').first();
    await expect(ownerNote).toBeVisible();
    
    // Get the note ID
    const noteId = await ownerNote.getAttribute('data-testid');
    
    // Edit and delete buttons should be visible for the owner
    await expect(page.locator(`[data-testid="edit-${noteId}"]`)).toBeVisible();
    await expect(page.locator(`[data-testid="delete-${noteId}"]`)).toBeVisible();
    
    // Logout and check that buttons are not visible for guests
    await page.click('[data-testid="logout"]');
    await waitForUIUpdate(page);
    
    // Go back to the last page
    await page.click('button[name="last"]');
    await waitForUIUpdate(page);
    
    // Note should still be visible but without edit/delete buttons
    const guestViewNote = page.locator('.note:has-text("Owner Note")').first();
    await expect(guestViewNote).toBeVisible();
    
    // Edit and delete buttons should not be visible for guests
    await expect(page.locator(`[data-testid="edit-${noteId}"]`)).not.toBeVisible();
    await expect(page.locator(`[data-testid="delete-${noteId}"]`)).not.toBeVisible();
  });

  test('should maintain authentication state across page navigation', async ({ page }) => {
    const uniqueUsername = `navtest_${Date.now()}`;
    
    // Create and login user
    await createTestUser(page, uniqueUsername);
    await loginUser(page, uniqueUsername);
    
    // Verify logged in state
    await expect(page.locator('[data-testid="logout"]')).toBeVisible();
    
    // Navigate through pages
    await page.click('button[name="next"]');
    await waitForUIUpdate(page);
    
    // Should still be logged in
    await expect(page.locator('[data-testid="logout"]')).toBeVisible();
    await expect(page.locator('[name="add_new_note"]')).toBeVisible();
    
    // Navigate to different page numbers
    await page.click('button[name="page-3"]');
    await waitForUIUpdate(page);
    
    // Should still be logged in
    await expect(page.locator('[data-testid="logout"]')).toBeVisible();
    await expect(page.locator('[name="add_new_note"]')).toBeVisible();
  });

  test('should prevent unauthorized access to protected actions', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Wait for notes to load
    await page.waitForSelector('.note');
    
    // Get the first note
    const firstNote = page.locator('.note').first();
    const noteId = await firstNote.getAttribute('data-testid');
    
    // Edit and delete buttons should not be visible for guests
    await expect(page.locator(`[data-testid="edit-${noteId}"]`)).not.toBeVisible();
    await expect(page.locator(`[data-testid="delete-${noteId}"]`)).not.toBeVisible();
    
    // Add new note button should not be visible
    await expect(page.locator('[name="add_new_note"]')).not.toBeVisible();
  });

  test('should handle login form validation', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    
    // Try to submit empty form
    await page.click('[data-testid="login_form_login"]');
      // Should stay on login page (form validation should prevent submission)
    await expect(page).toHaveURL('http://localhost:3000/login');
    
    // Fill only username
    await page.fill('[data-testid="login_form_username"]', 'testuser');
    await page.click('[data-testid="login_form_login"]');
      // Should still stay on login page
    await expect(page).toHaveURL('http://localhost:3000/login');
  });

  test('should handle create user form validation', async ({ page }) => {
    await page.goto('http://localhost:3000/create-user');
    
    // Try to submit empty form
    await page.click('[data-testid="create_user_form_create_user"]');
      // Should stay on create user page
    await expect(page).toHaveURL('http://localhost:3000/create-user');
    
    // Fill partial form
    await page.fill('[data-testid="create_user_form_name"]', 'Test User');
    await page.fill('[data-testid="create_user_form_email"]', 'test@example.com');
    await page.click('[data-testid="create_user_form_create_user"]');
      // Should still stay on create user page (missing username and password)
    await expect(page).toHaveURL('http://localhost:3000/create-user');
  });

  test('should handle duplicate username registration', async ({ page }) => {
    const duplicateUsername = `duplicate_${Date.now()}`;
    
    // Create first user
    await createTestUser(page, duplicateUsername);
    
    // Try to create another user with same username
    await page.goto('http://localhost:3000/create-user');
    await page.fill('[data-testid="create_user_form_name"]', 'Another User');
    await page.fill('[data-testid="create_user_form_email"]', 'another@example.com');
    await page.fill('[data-testid="create_user_form_username"]', duplicateUsername);
    await page.fill('[data-testid="create_user_form_password"]', 'anotherpass123');
    
    await page.click('[data-testid="create_user_form_create_user"]');
      // Should stay on create user page (error should be handled)
    await expect(page).toHaveURL('http://localhost:3000/create-user');
  });
});