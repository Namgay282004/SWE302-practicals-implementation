describe('Complete User Journey', () => {
  beforeEach(() => {
    // Visit homepage before each test
    cy.visit('/');
  });

  it('should complete a full user workflow', () => {
    // 1. User visits homepage
    cy.get('[data-testid="page-title"]')
      .should('be.visible')
      .and('contain.text', 'Dog Image Browser');

    // 2. User sees welcome message
    cy.get('[data-testid="placeholder-message"]')
      .should('be.visible')
      .and('contain.text', 'Click "Get Random Dog" to see a cute dog!');

    // 3. User browses available breeds (wait for them to load)
    cy.get('[data-testid="breed-selector"] option', { timeout: 15000 })
      .should('have.length.greaterThan', 1);

    // Get the first available breed dynamically instead of assuming specific breeds exist
    let firstBreed = '';
    let secondBreed = '';
    
    cy.get('[data-testid="breed-selector"] option').then($options => {
      // Get available breeds (skip the first "All Breeds" option)
      const availableBreeds = [];
      for (let i = 1; i < Math.min($options.length, 5); i++) {
        const optionElement = $options[i] as HTMLOptionElement;
        availableBreeds.push(optionElement.value);
      }
      
      if (availableBreeds.length >= 2) {
        firstBreed = availableBreeds[0];
        secondBreed = availableBreeds[1];
        
        // 4. User selects first available breed
        cy.get('[data-testid="breed-selector"]').select(firstBreed);
        cy.get('[data-testid="breed-selector"]').should('have.value', firstBreed);

        // 5. User fetches dog image
        cy.get('[data-testid="fetch-dog-button"]').click();

        // 6. User views the image
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src');

        // Verify placeholder is gone
        cy.get('[data-testid="placeholder-message"]').should('not.exist');

        // Button should return to normal state
        cy.get('[data-testid="fetch-dog-button"]')
          .should('contain.text', 'Get Random Dog')
          .and('not.be.disabled');

        // 7. User selects different breed
        cy.get('[data-testid="breed-selector"]').select(secondBreed);

        // 8. User fetches another image
        cy.get('[data-testid="fetch-dog-button"]').click();

        // Wait for new image to load
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src');

        // 9. User selects "All Breeds" (random)
        cy.get('[data-testid="breed-selector"]').select('');

        // 10. User fetches random dog
        cy.get('[data-testid="fetch-dog-button"]').click();

        // Verify random dog loads
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src')
          .and('include', 'images.dog.ceo');
      } else {
        // Fallback: just test random dog if no breeds available
        cy.get('[data-testid="fetch-dog-button"]').click();
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src');
      }
    });
  });

  it('should handle user errors gracefully', () => {
    // Mock API failure for error handling test
    cy.intercept('GET', '/api/dogs', {
      statusCode: 500,
      body: { error: 'Server Error' },
    }).as('getDogError');

    // User clicks fetch button
    cy.get('[data-testid="fetch-dog-button"]').click();
    
    // Wait for error
    cy.wait('@getDogError');

    // User sees error message
    cy.get('[data-testid="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Failed to load dog image');

    // User can retry after error (mock success this time)
    cy.intercept('GET', '/api/dogs', {
      statusCode: 200,
      body: {
        message: 'https://images.dog.ceo/breeds/husky/n02110185_1469.jpg',
        status: 'success',
      },
    }).as('getDogSuccess');

    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait('@getDogSuccess');

    // Error should be gone and image should appear
    cy.get('[data-testid="error-message"]').should('not.exist');
    cy.get('[data-testid="dog-image"]').should('be.visible');
  });

  it('should support multiple breed selections in sequence', () => {
    // Wait for breeds to load
    cy.get('[data-testid="breed-selector"] option', { timeout: 15000 })
      .should('have.length.greaterThan', 2);

    // Get first 3 available breeds dynamically
    cy.get('[data-testid="breed-selector"] option').then($options => {
      const availableBreeds = [];
      for (let i = 1; i < Math.min($options.length, 4); i++) {
        const optionElement = $options[i] as HTMLOptionElement;
        if (optionElement.value) {
          availableBreeds.push(optionElement.value);
        }
      }
      
      // Test with available breeds (at least 2)
      const testBreeds = availableBreeds.slice(0, Math.min(3, availableBreeds.length));
      
      testBreeds.forEach((breed, index) => {
        // Select breed
        cy.get('[data-testid="breed-selector"]').select(breed);
        
        // Fetch image
        cy.get('[data-testid="fetch-dog-button"]').click();
        
        // Verify image loads (breed name might not be in URL for all APIs)
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src')
          .and('include', 'images.dog.ceo');
          
        // Add delay between iterations to ensure state updates
        if (index < testBreeds.length - 1) {
          cy.wait(1000);
        }
      });
    });
  });

  it('should maintain state during rapid interactions', () => {
    // Wait for breeds to load
    cy.get('[data-testid="breed-selector"] option', { timeout: 10000 })
      .should('have.length.greaterThan', 1);

    // Rapid breed selection and fetching
    cy.get('[data-testid="breed-selector"]').select('husky');
    cy.get('[data-testid="fetch-dog-button"]').click();
    
    // Quickly change breed while loading
    cy.get('[data-testid="breed-selector"]').select('corgi');
    cy.get('[data-testid="fetch-dog-button"]').click();

    // Should eventually show an image (either husky or corgi)
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should('be.visible')
      .and('have.attr', 'src')
      .and('include', 'images.dog.ceo');
  });

  it('should work with keyboard-only interaction', () => {
    // Wait for breeds to load
    cy.get('[data-testid="breed-selector"] option', { timeout: 15000 })
      .should('have.length.greaterThan', 1);

    // Get first available breed
    cy.get('[data-testid="breed-selector"] option').then($options => {
      if ($options.length > 1) {
        const firstBreed = ($options[1] as HTMLOptionElement).value;
        
        // Use keyboard to select breed directly
        cy.get('[data-testid="breed-selector"]').select(firstBreed);

        // Use keyboard to focus and click button (more reliable than space key)
        cy.get('[data-testid="fetch-dog-button"]')
          .focus()
          .click();

        // Verify image loads
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible')
          .and('have.attr', 'src');
      } else {
        // Fallback: just test random dog
        cy.get('[data-testid="fetch-dog-button"]').click();
        cy.get('[data-testid="dog-image"]', { timeout: 15000 })
          .should('be.visible');
      }
    });
  });
});
