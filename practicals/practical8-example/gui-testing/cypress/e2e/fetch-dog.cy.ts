describe('Dog Image Browser - Breed Selection', () => {
  beforeEach(() => {
    cy.visit('/');
    // Wait for breeds to load
    cy.get('[data-testid="breed-selector"] option', { timeout: 10000 })
      .should('have.length.greaterThan', 1);
  });

  it('should load breed options in the dropdown', () => {
    // Check that dropdown has breeds
    cy.get('[data-testid="breed-selector"]')
      .find('option')
      .should('have.length.greaterThan', 1);

    // First option should be "All Breeds (Random)"
    cy.get('[data-testid="breed-selector"] option')
      .first()
      .should('have.text', 'All Breeds (Random)');
  });

  it('should fetch a specific breed when selected', () => {
    // Select a specific breed (e.g., 'husky')
    cy.get('[data-testid="breed-selector"]').select('husky');

    // Verify selection
    cy.get('[data-testid="breed-selector"]')
      .should('have.value', 'husky');

    // Click fetch button
    cy.get('[data-testid="fetch-dog-button"]').click();

    // Wait for image to load
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should('be.visible')
      .invoke('attr', 'src')
      .should('include', 'husky');
  });

  it('should allow switching between breeds', () => {
    // Select first breed
    cy.get('[data-testid="breed-selector"]').select('corgi');
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should('be.visible')
      .invoke('attr', 'src')
      .should('include', 'corgi');

    // Switch to another breed
    cy.get('[data-testid="breed-selector"]').select('poodle');
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should('be.visible')
      .invoke('attr', 'src')
      .should('include', 'poodle');

    // Switch back to random
    cy.get('[data-testid="breed-selector"]').select('');
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should('be.visible');
  });

  it('should capitalize breed names in the dropdown', () => {
    // Get a few breed options and check capitalization
    cy.get('[data-testid="breed-selector"] option')
      .eq(1) // Skip "All Breeds" option
      .invoke('text')
      .should('match', /^[A-Z]/); // First letter should be uppercase
  });
});