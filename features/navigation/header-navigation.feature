@regression
Feature: Header navigation
  The same header is offered on the home page and on the marketing pages, so a
  visitor can move between the public sections from anywhere.

  Scenario Outline: The "<link>" header link on the <start> page opens <path>
    Given a visitor is on the "<start>" page
    When the visitor follows the "<link>" link in the header
    Then the visitor is on the address "<path>"
    And the page has exactly 1 level 1 heading
    And the page has a "navigation" landmark named "Main navigation"

    Examples:
      | start   | link   | path             |
      | home    | Models | /models          |
      | pricing | Docs   | /docs/quickstart |

  Scenario: A product menu in the header reveals its links
    Given a visitor is on the "pricing" page
    Then the header does not show a "Text to Video" link
    When the visitor opens the "Video" menu in the header
    Then the header shows the following links:
      | link           | path                  |
      | Text to Video  | /video/text-to-video  |
      | Image to Video | /video/image-to-video |
