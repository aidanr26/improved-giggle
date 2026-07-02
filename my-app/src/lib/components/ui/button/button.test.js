// ============================================================================
// TESTING LIBRARY IMPORTS
// ============================================================================

// render() - puts a Svelte component into a virtual DOM for testing
// screen - provides query methods (like getByRole) to find elements in that DOM
import { render, screen } from '@testing-library/svelte';

// userEvent - library that simulates realistic user interactions (clicks, typing, etc.)
// Uses .setup() to initialize before use, then methods like .click() to interact
import { userEvent } from '@testing-library/user-event';

// ============================================================================
// COMPONENT & TEST FRAMEWORK IMPORTS
// ============================================================================

// Button - the Svelte component we're testing (from button.svelte)
import Button from './button.svelte';

// Vitest utilities:
// - describe() - groups related tests together
// - it() - defines a single test case
// - expect() - assertion function that checks if something is true
// - vi - Vitest utilities namespace (includes vi.fn() for mocking)
// - afterEach() - hook that runs after each test completes
import { describe, it, expect, vi, afterEach } from 'vitest';

// Jest DOM matchers - adds methods like .toBeInTheDocument() to expect()
// Allows semantic assertions that match how users interact with the DOM
import '@testing-library/jest-dom/vitest';

// ============================================================================
// TEST SUITE
// ============================================================================

// describe('Button', ...) - creates a test suite for the Button component
// All tests related to Button go inside this block
describe('Button', () => {
  // ========================================================================
  // CLEANUP HOOK
  // ========================================================================

  // afterEach() - runs after EVERY test in this describe block
  // Clears the DOM by setting body.innerHTML to empty string
  // Prevents tests from affecting each other (test isolation)
  // Why needed: if test 1 renders a button and test 2 renders another button,
  // without cleanup we'd have 2 buttons and screen.getByRole('button') would fail
  afterEach(() => {
    document.body.innerHTML = '';
  });

  // ========================================================================
  // TEST 1: RENDERING
  // ========================================================================

  // it() - defines a single test case with description
  // This test verifies the button component renders to the DOM at all
  it('renders a button', () => {
    // render(Button) - takes the Button component and creates it in virtual DOM
    // Puts the component into memory so we can test it without a browser
    render(Button);

    // screen.getByRole('button') - finds the first element with role="button"
    // This matches the <button> element in button.svelte
    // Throws error if no button found (test fails immediately)
    // Testing libraries prefer getByRole over class/ID selectors because
    // it tests the way users actually interact (by what element DOES)
    
    // expect(...).toBeInTheDocument() - assertion that checks:
    // "Is this element actually in the DOM?"
    // If true → test PASSES ✅
    // If false → test FAILS ❌
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  // ========================================================================
  // TEST 2: CLICK EVENT HANDLING
  // ========================================================================

  // it(..., async () => {}) - async test because userEvent operations are async
  // This test verifies that clicking the button fires its onclick handler
  it('registers a click event when clicked', async () => {
    // ====================================================================
    // STEP 1: CREATE MOCK FUNCTION
    // ====================================================================

    // vi.fn() - creates a mock function from Vitest
    // Mock function records:
    // - How many times it was called
    // - What arguments it received each time
    // We'll pass this as the onclick prop to track if click fired
    const handleClick = vi.fn();

    // ====================================================================
    // STEP 2: RENDER COMPONENT WITH MOCK HANDLER
    // ====================================================================

    // render(Button, { props: { onclick: handleClick } })
    // - First arg: Button component to render
    // - Second arg: options object with props to pass to component
    // - props: { onclick: handleClick } - passes our mock as the onclick prop
    // This connects our mock function to the button so it gets called on click
    render(Button, { props: { onclick: handleClick } });

    // ====================================================================
    // STEP 3: GET REFERENCE TO THE BUTTON ELEMENT
    // ====================================================================

    // screen.getByRole('button') - finds the rendered button in virtual DOM
    // Stores reference in 'button' variable so we can interact with it
    // Same query as test 1, but now we're storing it to click it
    const button = screen.getByRole('button');

    // ====================================================================
    // STEP 4: SIMULATE USER CLICKING
    // ====================================================================

    // userEvent.setup() - initializes the user event simulator
    // Returns a 'user' object with methods like .click(), .type(), etc.
    // Must be initialized before use (modern testing-library pattern)
    const user = userEvent.setup();

    // await user.click(button) - simulates a realistic user click
    // Does more than just fireEvent.click():
    // - Moves mouse to element
    // - Sets focus on element
    // - Triggers actual click event
    // - Releases mouse
    // Matches how a real browser handles clicks
    // 'await' is required because this is async - waits for click to complete
    // This click triggers the onclick handler we passed as a prop
    // Which calls our handleClick mock function
    await user.click(button);

    // ====================================================================
    // STEP 5: ASSERT THE HANDLER WAS CALLED
    // ====================================================================

    // expect(handleClick).toHaveBeenCalledOnce()
    // Checks that our mock function was called exactly 1 time
    // toHaveBeenCalledOnce() is provided by @testing-library/jest-dom
    // If the mock was called once → test PASSES ✅ (click worked!)
    // If the mock was never called → test FAILS ❌ (click didn't work)
    // If the mock was called 2+ times → test FAILS ❌ (click fired multiple times)
    expect(handleClick).toHaveBeenCalledOnce();
  });
});

// ============================================================================
// SUMMARY OF WHAT THIS FILE TESTS
// ============================================================================

// Test 1 (renders a button):
// ✓ Verifies button component exists and renders
// ✓ Ensures element has role="button" (accessibility)

// Test 2 (registers click event when clicked):
// ✓ Verifies button accepts onclick prop (prop passing)
// ✓ Verifies onclick fires when button is clicked (event handling)
// ✓ Verifies click happens only once (no duplicate clicks)

// ============================================================================
// KEY TESTING PATTERNS LEARNED
// ============================================================================

// Pattern 1: Mock Functions
// - vi.fn() creates functions that track calls
// - Lets you spy on whether code was called
// - Use case: verify event handlers fire

// Pattern 2: Component Rendering
// - render(Component, { props: {...} }) renders to virtual DOM
// - Lets you test without a real browser
// - Props are passed like HTML attributes

// Pattern 3: User Interactions
// - userEvent simulates realistic user behavior
// - More accurate than fireEvent
// - Use case: clicks, typing, form submissions

// Pattern 4: Assertions
// - expect() checks if things are true
// - Matchers like .toBeInTheDocument() are readable
// - Multiple assertions per test is OK (each checks one thing)

// Pattern 5: Test Cleanup
// - afterEach() runs after each test
// - Clears state so tests don't interfere with each other
// - Essential for test isolation and reliability