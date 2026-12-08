@regression
Feature: Model catalogue
  The catalogue lists every model with its price, grouped by media type, and
  each model has a page of its own.

  Background:
    Given a visitor is on the "models" page

  @smoke
  Scenario: The catalogue counts match the models it lists
    Then the catalogue lists at least 20 models
    And the number in the page heading equals the number of listed models
    And every category shortcut shows the number of models in its section

  Scenario: Searching narrows the catalogue to the matching models
    When the visitor searches the catalogue for "seedream"
    Then every listed model name contains "seedream"
    And fewer models are listed than before the search
    When the visitor clears the catalogue search
    Then all models are listed again

  Scenario: A model card opens the page of that model
    When the visitor opens the first model in the catalogue
    Then the model page is headed with the name of that model
    And the model page shows a price per generation
    And the model page offers a link to try the model after signing up
    And the main content shows a "Models" link to "/models"
