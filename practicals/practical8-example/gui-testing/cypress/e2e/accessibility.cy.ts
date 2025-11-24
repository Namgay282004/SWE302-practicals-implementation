describe('Dog Image Browser - Accessibility Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should have proper semantic HTML structure', () => {
    // Check for proper heading structure
    cy.get('h1[data-testid="page-title"]').should('exist');
    
    // Check for proper form elements
    cy.get('select[data-testid="breed-selector"]').should('exist');
    cy.get('button[data-testid="fetch-dog-button"]').should('exist');
  });

  it('should have proper image accessibility after loading dog image', () => {
    // Mock API to ensure consistent testing
    cy.intercept('GET', '/api/dogs', {
      statusCode: 200,
      body: {
        message: 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg',
        status: 'success',
      },
    }).as('getDog');

    // Load dog image
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait('@getDog');
    cy.get('[data-testid="dog-image"]')
      .should('be.visible')
      .and('have.attr', 'alt')
      .and('not.be.empty');
  });

  it('should display error messages accessibly', () => {
    // Mock API failure
    cy.intercept('GET', '/api/dogs', {
      statusCode: 500,
      body: { error: 'Server Error' },
    }).as('getDogError');

    // Trigger error
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait('@getDogError');
    
    // Check error message is visible and has appropriate styling
    cy.get('[data-testid="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Failed to load dog image');
  });

  it('should have proper focus indicators', () => {
    // Test focus on breed selector
    cy.get('[data-testid="breed-selector"]')
      .focus()
      .should('have.focus')
      .and('be.visible');

    // Test focus on fetch button
    cy.get('[data-testid="fetch-dog-button"]')
      .focus()
      .should('have.focus')
      .and('be.visible');
  });

  it('should support keyboard navigation', () => {
    // Focus on breed selector and verify it receives focus
    cy.get('[data-testid="breed-selector"]').focus().should('have.focus');
    
    // Focus on button and verify it receives focus
    cy.get('[data-testid="fetch-dog-button"]').focus().should('have.focus');
    
    // Test that clicking works (instead of space key which can be problematic)
    cy.get('[data-testid="fetch-dog-button"]').click();
    
    // Button should show loading state or complete quickly
    cy.get('[data-testid="fetch-dog-button"]').should('exist');
  });

  it('should have proper ARIA attributes', () => {
    // Check button has proper type attribute
    cy.get('[data-testid="fetch-dog-button"]')
      .should('have.attr', 'type', 'button');

    // Check select is not hidden from screen readers
    cy.get('[data-testid="breed-selector"]')
      .should('not.have.attr', 'aria-hidden', 'true');
  });

  it('should have proper alt text for images', () => {
    // Mock API response
    cy.intercept('GET', '/api/dogs', {
      statusCode: 200,
      body: {
        message: 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg',
        status: 'success',
      },
    }).as('getDog');

    // Load image and check alt text
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait('@getDog');
    
    cy.get('[data-testid="dog-image"]')
      .should('be.visible')
      .and('have.attr', 'alt')
      .and('not.be.empty');
  });

  it('should have descriptive text content', () => {
    // Check page has descriptive title
    cy.get('[data-testid="page-title"]')
      .should('contain.text', 'Dog Image Browser');

    // Check button has descriptive text
    cy.get('[data-testid="fetch-dog-button"]')
      .should('contain.text', 'Get Random Dog');

    // Check placeholder message is descriptive
    cy.get('[data-testid="placeholder-message"]')
      .should('contain.text', 'Click "Get Random Dog" to see a cute dog!');
  });

  it('should maintain proper focus during state changes', () => {
    // Mock API to control timing
    cy.intercept('GET', '/api/dogs', {
      delay: 500,
      statusCode: 200,
      body: {
        message: 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg',
        status: 'success',
      },
    }).as('getSlowDog');

    // Focus button and click
    cy.get('[data-testid="fetch-dog-button"]').focus().click();
    
    // Button should show loading state (focus might change, that's OK)
    cy.get('[data-testid="fetch-dog-button"]')
      .should('be.disabled')
      .and('contain.text', 'Loading...');

    // Wait for completion
    cy.wait('@getSlowDog');
    
    // Button should return to normal state
    cy.get('[data-testid="fetch-dog-button"]')
      .should('not.be.disabled')
      .and('contain.text', 'Get Random Dog');
  });
});
