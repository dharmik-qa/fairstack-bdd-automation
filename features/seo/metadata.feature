@seo @regression
Feature: Search and sharing metadata
  Search engines and link previews rely on the title, description, canonical
  link and Open Graph tags of each page, and on the robots file and sitemap.

  Scenario Outline: The <page> page declares its search and sharing metadata
    Given a visitor is on the "<page>" page
    Then the browser tab title contains "FairStack"
    And the document language is "en"
    And the meta description is at least 50 characters long
    And the canonical link points to the current address
    And the Open Graph title matches the browser tab title
    And the Open Graph address matches the canonical link
    And the Open Graph "type" tag is "website"
    And the Open Graph "site_name" tag is "FairStack"
    And the Open Graph image is an absolute https address
    And the Twitter card type is "summary_large_image"

    Examples:
      | page    |
      | home    |
      | pricing |
      | models  |

  Scenario: The home page publishes structured data and a sharing image
    Given a visitor is on the "home" page
    Then the structured data includes an "Organization" named "FairStack"
    And the structured data includes a "WebSite" named "FairStack"
    And the Open Graph image is served as an image

  @smoke
  Scenario: The robots file points crawlers to the sitemap
    When the robots file is requested
    Then the robots file allows crawling of the "/" path
    And the sitemap named in the robots file lists at least 1 entry
