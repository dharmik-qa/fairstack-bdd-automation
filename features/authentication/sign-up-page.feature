@regression
Feature: Sign-up page
  The sign-up form is inspected as a visitor sees it. No account is created:
  nothing is typed into the form and it is never submitted.

  @smoke
  Scenario: The sign-up form offers email, password and Google sign-up
    Given a visitor is on the "sign-up" page
    Then the "Create account" tab is selected
    And the "Email" field is displayed
    And the "Email" field is empty
    And the "Password" field is displayed
    And the "Password" field is masked
    And the "product updates" checkbox is not ticked
    And the "Create account" button is displayed
    And the "Continue with Google" button is displayed
    And the page shows a "Sign in" link to "/login"
    And the page shows a "Terms" link to "/terms"
    And the page shows a "Privacy Policy" link to "/privacy"

  Scenario: A signed-out visitor who opens the app is sent to sign-up
    When a visitor opens the address "/app/library"
    Then the visitor is on the address "/register"
    And the address carries the return path "/app/library"
    And the "Create account" button is displayed
