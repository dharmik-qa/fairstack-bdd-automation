@regression
Feature: Legal pages
  The terms, the privacy policy and the acceptable use policy are public, dated
  and reachable from the footer of every marketing page.

  Scenario Outline: The <page> page publishes a dated document in numbered sections
    Given a visitor is on the "<page>" page
    Then the page heading is "<heading>"
    And the browser tab title contains "<heading>"
    And the document shows an "<dated>" line
    And the document has at least 3 numbered sections
    And the footer shows the following links:
      | link           | path            |
      | Terms          | /terms          |
      | Privacy        | /privacy        |
      | Acceptable Use | /acceptable-use |

    Examples:
      | page           | heading               | dated          |
      | terms          | Terms of Service      | Effective Date |
      | privacy        | Privacy Policy        | Effective Date |
      | acceptable use | Acceptable Use Policy | Last Updated   |
