export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Art Museum — Digital Art Gallery API',
    version: '1.0.0',
    description:
      'RESTful API documentation for the Digital Art Museum covering authentication, role-based access control (VISITOR, USER, ADMIN), 32+ famous artists, artworks, curated collections, favorites, museum shop products, shopping cart, orders, and admin analytics.',
  },
  servers: [{ url: '/', description: 'Current server' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Role: { type: 'string', enum: ['VISITOR', 'USER', 'ADMIN'] },
      ErrorResponse: {
        type: 'object',
        properties: { error: { type: 'string' } },
      },
      AuthCredentials: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
        },
      },
      RegisterDto: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
        },
      },
      ArtistDto: {
        type: 'object',
        required: ['name', 'birthDate', 'birthPlace', 'country', 'movement', 'period', 'bio'],
        properties: {
          name: { type: 'string' },
          birthDate: { type: 'string' },
          deathDate: { type: 'string', nullable: true },
          birthPlace: { type: 'string' },
          deathPlace: { type: 'string', nullable: true },
          country: { type: 'string' },
          movement: { type: 'string' },
          period: { type: 'string' },
          bio: { type: 'string' },
          quote: { type: 'string' },
          featured: { type: 'boolean' },
        },
      },
      ArtworkDto: {
        type: 'object',
        required: ['title', 'artistId', 'year', 'period', 'movement', 'country', 'medium', 'location', 'description'],
        properties: {
          title: { type: 'string' },
          artistId: { type: 'string' },
          year: { type: 'integer' },
          period: { type: 'string' },
          movement: { type: 'string' },
          country: { type: 'string' },
          medium: { type: 'string' },
          dimensions: { type: 'string' },
          location: { type: 'string' },
          description: { type: 'string' },
          historicalBackground: { type: 'string' },
          interestingFacts: { type: 'array', items: { type: 'string' } },
          collectionIds: { type: 'array', items: { type: 'string' } },
          popular: { type: 'boolean' },
          isLatest: { type: 'boolean' },
        },
      },
      CollectionDto: {
        type: 'object',
        required: ['title', 'description'],
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          description: { type: 'string' },
          curatorialNote: { type: 'string' },
          artworkIds: { type: 'array', items: { type: 'string' } },
          featured: { type: 'boolean' },
        },
      },
      ProductDto: {
        type: 'object',
        required: ['title', 'artistName', 'category', 'price', 'description', 'stock'],
        properties: {
          title: { type: 'string' },
          artistName: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Art Prints', 'Posters', 'Art Books', 'Selected Collections'],
          },
          price: { type: 'number' },
          description: { type: 'string' },
          dimensions: { type: 'string' },
          material: { type: 'string' },
          stock: { type: 'integer' },
        },
      },
      CartAddDto: {
        type: 'object',
        required: ['productId', 'quantity'],
        properties: {
          productId: { type: 'string' },
          quantity: { type: 'integer', minimum: 1 },
        },
      },
      OrderCreateDto: {
        type: 'object',
        required: ['shippingAddress'],
        properties: {
          shippingAddress: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Server health check',
        responses: { 200: { description: 'Healthy status' } },
      },
    },
    '/api/auth/status': {
      get: {
        tags: ['Authentication'],
        summary: 'Check whether first-run administrator setup is available',
        responses: { 200: { description: 'Admin claim status' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new USER account',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterDto' } } },
        },
        responses: {
          201: { description: 'Account created with JWT token' },
          409: { description: 'Email already exists' },
        },
      },
    },
    '/api/auth/claim-admin': {
      post: {
        tags: ['Authentication'],
        summary: 'One-time bootstrap claim for the first ADMIN account (locked once claimed or when ADMIN_PASSCODE is set)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterDto' } } },
        },
        responses: {
          201: { description: 'Admin claimed and authenticated' },
          403: { description: 'Disabled because env passcode is configured' },
          409: { description: 'Admin already claimed' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate and receive a JWT bearer token',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthCredentials' } } },
        },
        responses: {
          200: { description: 'Authenticated session' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'User profile' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/auth/profile': {
      patch: {
        tags: ['Authentication'],
        summary: 'Update authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Updated profile' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'List all users (ADMIN only)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'User list' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/users/{id}/role': {
      patch: {
        tags: ['Users'],
        summary: 'Update a user role (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Role updated' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/artists': {
      get: {
        tags: ['Artists'],
        summary: 'List artists with search, filters, and pagination',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'movement', in: 'query', schema: { type: 'string' } },
          { name: 'country', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Paginated artist list' } },
      },
      post: {
        tags: ['Artists'],
        summary: 'Create a new artist (ADMIN only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ArtistDto' } } },
        },
        responses: { 201: { description: 'Artist created' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/artists/{id}': {
      get: {
        tags: ['Artists'],
        summary: 'Get artist profile and artworks by ID or slug',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Artist details' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Artists'],
        summary: 'Update artist (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated artist' }, 403: { description: 'Admin required' } },
      },
      delete: {
        tags: ['Artists'],
        summary: 'Delete artist (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/artworks': {
      get: {
        tags: ['Artworks'],
        summary: 'List artworks with period, year, artist, movement, country, and search filters',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'period', in: 'query', schema: { type: 'string' } },
          { name: 'movement', in: 'query', schema: { type: 'string' } },
          { name: 'country', in: 'query', schema: { type: 'string' } },
          { name: 'artistId', in: 'query', schema: { type: 'string' } },
          { name: 'yearFrom', in: 'query', schema: { type: 'integer' } },
          { name: 'yearTo', in: 'query', schema: { type: 'integer' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Paginated artworks' } },
      },
      post: {
        tags: ['Artworks'],
        summary: 'Create an artwork (ADMIN only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ArtworkDto' } } },
        },
        responses: { 201: { description: 'Artwork created' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/artworks/facets': {
      get: {
        tags: ['Artworks'],
        summary: 'Get available filter facets (periods, movements, countries, year bounds)',
        responses: { 200: { description: 'Filter facets' } },
      },
    },
    '/api/artworks/{id}': {
      get: {
        tags: ['Artworks'],
        summary: 'Get artwork details and related artworks',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Artwork detail' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Artworks'],
        summary: 'Update artwork (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated artwork' }, 403: { description: 'Admin required' } },
      },
      delete: {
        tags: ['Artworks'],
        summary: 'Delete artwork (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/collections': {
      get: {
        tags: ['Collections'],
        summary: 'List all curated collections',
        responses: { 200: { description: 'Collections list' } },
      },
      post: {
        tags: ['Collections'],
        summary: 'Create a collection (ADMIN only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CollectionDto' } } },
        },
        responses: { 201: { description: 'Collection created' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/collections/{id}': {
      get: {
        tags: ['Collections'],
        summary: 'Get collection and all included artworks',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Collection detail' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Collections'],
        summary: 'Update collection (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated collection' }, 403: { description: 'Admin required' } },
      },
      delete: {
        tags: ['Collections'],
        summary: 'Delete collection (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/favorites': {
      get: {
        tags: ['Favorites'],
        summary: 'List authenticated user favorite artworks',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Favorite artworks' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/api/favorites/{artworkId}': {
      post: {
        tags: ['Favorites'],
        summary: 'Toggle artwork favorite state',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'artworkId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated favorite state' }, 401: { description: 'Unauthorized' } },
      },
      delete: {
        tags: ['Favorites'],
        summary: 'Remove artwork from favorites',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'artworkId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Removed from favorites' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'List museum shop products',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Product list' } },
      },
      post: {
        tags: ['Products'],
        summary: 'Create shop product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductDto' } } },
        },
        responses: { 201: { description: 'Product created' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get single product details',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product detail' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Products'],
        summary: 'Update product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated product' }, 403: { description: 'Admin required' } },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get current user shopping cart',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Cart contents' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Cart'],
        summary: 'Add item to cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CartAddDto' } } },
        },
        responses: { 200: { description: 'Updated cart' }, 401: { description: 'Unauthorized' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Clear shopping cart',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Cart cleared' } },
      },
    },
    '/api/cart/{productId}': {
      patch: {
        tags: ['Cart'],
        summary: 'Update item quantity in cart',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated cart' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove item from cart',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated cart' } },
      },
    },
    '/api/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List authenticated user orders',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'User order history' }, 401: { description: 'Unauthorized' } },
      },
      post: {
        tags: ['Orders'],
        summary: 'Place an order from current shopping cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/OrderCreateDto' } } },
        },
        responses: { 201: { description: 'Order created' }, 400: { description: 'Empty cart or insufficient stock' } },
      },
    },
    '/api/admin/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List all museum orders (ADMIN only)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'All orders' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/admin/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update order status (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order updated' }, 403: { description: 'Admin required' } },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Dashboard KPIs, recent users, recent orders, and activity series (ADMIN only)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Analytics payload' }, 403: { description: 'Admin required' } },
      },
    },
  },
};
