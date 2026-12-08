@regression
Feature: Sign-in page
  The sign-in form is inspected as a visitor sees it. Nothing is typed into it
  and it is never submitted.

  Background:
    Given a visitor is on the "sign-in" page

  @smoke
  Scenario: The sign-in form offers email, password and Google sign-in
    Then the "Sign in" tab is selected
    And the "Email" field is displayed
    And the "Email" field is empty
    And the "Password" field is displayed
    And the "Password" field is masked
    And the "Keep me signed in" checkbox is not ticked
    And the "Sign in" button is displayed
    And the "Continue with Google" button is displayed
    And the page shows a "Terms" link to "/terms"
    And the page shows a "Privacy Policy" link to "/privacy"

  Scenario: The password field can be revealed and masked again
    When the visitor presses the "Show password" button
    Then the "Password" field is readable
    When the visitor presses the "Hide password" button
    Then the "Password" field is masked

  Scenario: The create-account tab switches to the sign-up form
    When the visitor selects the "Create account" tab
    Then the visitor is on the address "/register"
    And the "Create account" tab is selected
    And the "Create account" button is displayed

  Scenario: The forgotten-password link opens the reset request form
    When the visitor follows the "Forgot?" link in the page
    Then the visitor is on the address "/forgot-password"
    And the "Email" field is displayed
    And the "Send reset link" button is displayed
    And the page shows a "Sign in" link to "/login"
