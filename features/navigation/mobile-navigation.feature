@mobile @regression
Feature: Mobile navigation
  On a phone the header links are collapsed behind a menu toggle and every page
  has to fit the width of the screen.

  Scenario: The home page menu stays collapsed until the visitor opens it
    Given a visitor is on the "home" page
    Then the page has a "main" landmark
    And the header does not show a "Pricing" link
    When the visitor opens the mobile menu
    Then the header shows the following links:
      | link          | path             |
      | Models        | /models          |
      | Pricing       | /pricing         |
      | Docs          | /docs/quickstart |
      | Log in        | /login           |
      | Get started → | /register        |
    And the page does not scroll horizontally

  @smoke
  Scenario: The mobile menu leads from pricing to the model catalogue
    Given a visitor is on the "pricing" page
    When the visitor opens the mobile menu
    And the visitor follows the "Models" link in the header
    Then the visitor is on the address "/models"
    And the page has exactly 1 level 1 heading
    And the page does not scroll horizontally

  Scenario: The sign-in form fits a phone screen
    Given a visitor is on the "sign-in" page
    Then the "Email" field is displayed
    And the "Password" field is displayed
    And the "Sign in" button is displayed
    And the page does not scroll horizontally
