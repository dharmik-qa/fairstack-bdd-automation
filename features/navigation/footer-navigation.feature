@regression
Feature: Footer navigation
  The footer gives access to the company and legal pages and to the official
  social profiles, and none of its public links may lead to an error page.

  Scenario: The home page footer links to company, legal and social destinations
    Given a visitor is on the "home" page
    Then the footer shows the following links:
      | link    | path     |
      | About   | /about   |
      | Pricing | /pricing |
      | Careers | /careers |
      | Contact | /contact |
      | Terms   | /terms   |
      | Privacy | /privacy |
    And the footer shows the following external links:
      | link        | url                                        |
      | X / Twitter | https://x.com/fairstack                    |
      | YouTube     | https://www.youtube.com/@fairstack         |
      | LinkedIn    | https://www.linkedin.com/company/fairstack |
      | GitHub      | https://github.com/fairstack               |

  Scenario: Every public link in the home page footer resolves
    Given a visitor is on the "home" page
    When the public links in the footer are requested
    Then at least 10 links were requested
    And none of the requested links responds with an error status

  Scenario: An unknown address shows the not-found page
    When a visitor opens the address "/qa-missing-page-check"
    Then the server responds with status 404
    And the page heading contains "Page Not Found"
    And the page shows a "Back to home" link to "/"
