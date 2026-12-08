@auth
Feature: Signed-in session
  These scenarios reuse a session saved by the sign-in setup. They need the
  E2E_EMAIL and E2E_PASSWORD variables and are skipped when either is missing.

  Each address below sends a signed-out visitor to the sign-up page, so staying
  on it shows that the saved session is accepted by the app.

  Scenario Outline: A signed-in user can open <address> without being asked to sign in
    When the signed-in user opens the address "<address>"
    Then the user is not sent to the sign-in or sign-up page
    And the user is still within "<address>"

    Examples:
      | address               |
      | /app/library          |
      | /app/create/image     |
      | /app/apps             |
      | /app/settings/connect |
