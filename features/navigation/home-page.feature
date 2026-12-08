@smoke @regression
Feature: Home page
  The home page is the public entry point of the site. It identifies the product,
  exposes the main navigation and offers a way to sign in or create an account.

  Background:
    Given a visitor is on the "home" page

  Scenario: The home page exposes its landmarks and a single main heading
    Then the page has a "navigation" landmark named "Main navigation"
    And the page has a "main" landmark
    And the page has a "contentinfo" landmark
    And the page has exactly 1 level 1 heading
    And the browser tab title contains "FairStack"

  Scenario: The header links to the public sections and the account pages
    Then the header shows the following links:
      | link          | path             |
      | Models        | /models          |
      | Styles        | /styles          |
      | Pricing       | /pricing         |
      | Compare       | /compare         |
      | Docs          | /docs/quickstart |
      | Log in        | /login           |
      | Get started → | /register        |

  Scenario: The primary call to action opens the sign-up page
    When the visitor follows the "Get started →" link in the header
    Then the visitor is on the address "/register"
    And the address carries the return path "/app/home"
    And the "Create account" button is displayed
