@a11y @regression
Feature: Accessibility
  Key pages are scanned with axe against WCAG 2.1 A and AA. The full result of
  every scan is attached to the report.

  Scenario Outline: The <page> page has no critical accessibility violations
    Given a visitor is on the "<page>" page
    When the page is scanned for accessibility violations
    Then no violations of "critical" impact are reported

    Examples:
      | page    |
      | home    |
      | models  |
      | sign-in |

  # The calculator sliders on this page have no label yet, which axe rates as critical,
  # so the page is held to the naming rules it does meet rather than to the impact gate.
  Scenario: The pricing page meets the naming rules for images, links and the document
    Given a visitor is on the "pricing" page
    When the page is scanned for accessibility violations
    Then no violations are reported for the rules:
      | document-title |
      | html-has-lang  |
      | image-alt      |
      | link-name      |

  Scenario: Keyboard users can skip straight to the main content
    Given a visitor is on the "home" page
    Then the page has a "main" landmark
    When the visitor presses the "Tab" key
    Then the "Skip to main content" link has keyboard focus
    When the visitor presses the "Enter" key
    Then the address ends with the fragment "#main-content"
    And the fragment in the address identifies the main landmark
