@regression
Feature: Pricing
  The pricing page explains pay-per-generation pricing, lists per-model prices,
  lets a visitor estimate a monthly spend and answers common questions.

  Background:
    Given a visitor is on the "pricing" page

  @smoke
  Scenario: The pricing page invites the visitor to create an account
    Then the page has exactly 1 level 1 heading
    And the browser tab title contains "Pricing"
    And the main content shows a "Get started →" link to "/register"

  Scenario: The price table lists models with dollar prices for every media type
    Then the price table lists at least 1 model under each media type:
      | Image |
      | Video |
      | Voice |
      | Music |
    And every model in the price table shows a dollar price

  Scenario: The cost calculator keeps its total in step with the sliders
    Then the calculator total equals the sum of its line totals
    When the visitor sets the "images" slider to its minimum
    Then the "images" line total is "$0.00"
    And the calculator total equals the sum of its line totals

  Scenario: A frequently asked question expands to show its answer
    Then the FAQ lists at least 3 questions
    And question 1 in the FAQ is collapsed
    When the visitor expands question 1 in the FAQ
    Then question 1 in the FAQ shows its answer
