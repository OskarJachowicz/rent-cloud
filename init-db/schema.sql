DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS archived_bookings CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS properties CASCADE;
DROP TABLE IF EXISTS host_role_requests CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Tabela: Users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CLIENT',
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE, -- Przydatne dla Admina do blokowania kont
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT check_user_role CHECK (role IN ('GUEST', 'USER', 'CLIENT', 'HOST', 'ADMIN'))
);

-- Tabela: Host role requests
CREATE TABLE host_role_requests (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,

    CONSTRAINT check_host_role_request_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    CONSTRAINT fk_host_role_requests_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela: Properties
CREATE TABLE properties (
    id SERIAL PRIMARY KEY,
    host_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price_per_night NUMERIC(10, 2) NOT NULL CHECK (price_per_night > 0),
    location_lat NUMERIC(9, 6),
    location_lng NUMERIC(9, 6),
    is_available BOOLEAN NOT NULL DEFAULT TRUE, -- Szybkie ukrywanie oferty przez Gospodarza
    max_guests INT NOT NULL,
    num_of_bedrooms INT NOT NULL DEFAULT 0,
    num_of_beds INT NOT NULL DEFAULT 0,
    num_of_baths INT NOT NULL DEFAULT 0,
    city VARCHAR(100),
    category VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_properties_host FOREIGN KEY (host_id) 
        REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela: Property Images
CREATE TABLE property_images (
    id SERIAL PRIMARY KEY,
    property_id INT NOT NULL,
    image_url VARCHAR(512) NOT NULL, -- Link do zdjęcia
    is_main BOOLEAN NOT NULL DEFAULT FALSE, -- Czy to zdjęcie główne na liście wyszukiwania
    
    CONSTRAINT fk_images_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE CASCADE
);

-- Tabela: Bookings
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    property_id INT NOT NULL,
    client_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    guest_count INT NOT NULL DEFAULT 1 CHECK (guest_count >= 1),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT check_booking_dates CHECK (end_date > start_date),
    CONSTRAINT check_booking_status CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
    
    CONSTRAINT fk_bookings_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_client FOREIGN KEY (client_id) 
        REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela: Archived bookings
CREATE TABLE archived_bookings (
   id SERIAL PRIMARY KEY,
   property_id INTEGER NOT NULL,
   user_id INTEGER NOT NULL,
   start_date DATE NOT NULL,
   end_date DATE NOT NULL,
   guest_count INTEGER NOT NULL DEFAULT 1 CHECK (guest_count >= 1),
   total_price DECIMAL(10, 2),
   status VARCHAR(50),
   archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   property_title VARCHAR(255) NOT NULL,

   CONSTRAINT fk_arch_property FOREIGN KEY (property_id)
       REFERENCES properties (id),
   CONSTRAINT fk_arch_user FOREIGN KEY (user_id)
       REFERENCES users (id)
);

-- Tabela: Reviews
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    property_id INT NOT NULL,
    client_id INT NOT NULL,
    cleanliness_rating INT NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
    communication_rating INT NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
    location_rating INT NOT NULL CHECK (location_rating BETWEEN 1 AND 5),
    value_rating INT NOT NULL CHECK (value_rating BETWEEN 1 AND 5),
    overall_rating DOUBLE PRECISION NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_reviews_property FOREIGN KEY (property_id)
        REFERENCES properties(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_client FOREIGN KEY (client_id) 
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uk_review_property_client UNIQUE (property_id, client_id)
);

-- Tabela: Messages
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    property_id INT NOT NULL,
    content TEXT NOT NULL,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT check_distinct_users CHECK (sender_id <> receiver_id),
    
    CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) 
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_receiver FOREIGN KEY (receiver_id) 
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_property FOREIGN KEY (property_id) 
        REFERENCES properties(id) ON DELETE CASCADE
);
