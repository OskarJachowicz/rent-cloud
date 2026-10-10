-- ==========================================
-- 1. TABELA: users (Wszyscy użytkownicy)
-- ==========================================
-- Hasło dla wszystkich kont demonstracyjnych: password
INSERT INTO users (name, email, password_hash, role, is_active, created_at) VALUES
('Jan Kowalski', 'jan.kowalski@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'HOST', true, '2026-01-10 12:00:00'),
('Anna Nowak', 'anna.nowak@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'HOST', true, '2026-01-15 14:30:00'),
('Mariusz Wolny', 'mariusz.wolny@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'HOST', true, '2026-02-01 09:15:00'),
('Katarzyna Mądra', 'katarzyna.m@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'HOST', true, '2026-02-10 18:20:00'),
('Kamil Rezerwator', 'kamil666bat@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CLIENT', true, '2026-03-01 11:00:00'),
('Piotr Gość', 'piotr.gosc@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CLIENT', true, '2026-03-05 15:45:00'),
('Ola Klient', 'ola.klient@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CLIENT', true, '2026-03-12 22:10:00'),
('Tomek Testowy', 'tomek.test@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CLIENT', true, '2026-04-01 13:00:00'),
('Alicja Szef', 'alicja.admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', true, '2026-01-01 08:00:00'),
('Marcin Mod', 'marcin.mod@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', true, '2026-01-05 09:00:00');

-- ==========================================
-- 2. TABELA: properties (Nieruchomości - host_id: 1-4)
-- ==========================================
INSERT INTO properties (host_id, title, description, price_per_night, location_lat, location_lng, is_available, max_guests, city) VALUES
(1, 'Apartament z widokiem na Pałac', 'Luksusowy apartament w samym centrum Warszawy.', 350.00, 52.229700, 21.012200, true, 4, 'Warszawa'),
(1, 'Przytulna kawalerka na Pradze', 'Ciche mieszkanie, świetnie skomunikowane.', 180.00, 52.250000, 21.040000, true, 2, 'Warszawa'),
(2, 'Nowoczesny Loft blisko Rynku', 'Industrialny styl, wysoki standard wykończenia.', 290.00, 50.061400, 19.937200, true, 3, 'Kraków'),
(2, 'Studio na Kazimierzu', 'W sercu kultowej dzielnicy żydowskiej.', 220.00, 50.050000, 19.944000, true, 2, 'Kraków'),
(3, 'Dom nad samym jeziorem', 'Prywatny pomost, kajaki do dyspozycji gości.', 650.00, 53.778400, 20.480100, true, 8, 'Olsztyn'),
(3, 'Chata w lesie', 'Dla ludzi szukających całkowitego spokoju i resetu.', 400.00, 53.800000, 20.500000, true, 5, 'Olsztyn'),
(4, 'Apartament Baltic View', 'Zaledwie 50 metrów od piaszczystej plaży.', 550.00, 54.441800, 18.560100, true, 4, 'Sopot'),
(4, 'Designerskie mieszkanie przy molo', 'Blisko restauracji i głównych atrakcji Sopotu.', 480.00, 54.445000, 18.570000, true, 2, 'Sopot'),
(1, 'Apartament Retro we Wrocławiu', 'Klimatyczne wnętrze z lat 70. w nowym wydaniu.', 260.00, 51.107900, 17.038500, true, 3, 'Wrocław'),
(2, 'Willa Pod Gwiazdami', 'Duży ogród, basen oraz miejsce na ognisko.', 1200.00, 54.120000, 15.550000, true, 10, 'Mielno');

-- ==========================================
-- 3. TABELA: property_images (Zdjęcia - property_id: 1-10)
-- ==========================================
INSERT INTO property_images (property_id, image_url, is_main) VALUES
(1, 'https://example.com/img/prop1_main.jpg', true),
(2, 'https://example.com/img/prop2_main.jpg', true),
(3, 'https://example.com/img/prop3_main.jpg', true),
(4, 'https://example.com/img/prop4_main.jpg', true),
(5, 'https://example.com/img/prop5_main.jpg', true),
(6, 'https://example.com/img/prop6_main.jpg', true),
(7, 'https://example.com/img/prop7_main.jpg', true),
(8, 'https://example.com/img/prop8_main.jpg', true),
(9, 'https://example.com/img/prop9_main.jpg', true),
(10, 'https://example.com/img/prop10_main.jpg', true);

-- ==========================================
-- 4. TABELA: bookings (Aktywne rezerwacje - przyszłość 2026)
-- ==========================================
INSERT INTO bookings (property_id, client_id, start_date, end_date, total_price, status) VALUES
(1, 5, '2026-07-15', '2026-07-20', 1750.00, 'CONFIRMED'),
(2, 6, '2026-07-18', '2026-07-22', 720.00, 'CONFIRMED'),
(3, 7, '2026-08-01', '2026-08-05', 1160.00, 'PENDING'),
(4, 8, '2026-08-10', '2026-08-12', 440.00, 'CONFIRMED'),
(5, 5, '2026-09-01', '2026-09-07', 3900.00, 'CONFIRMED'),
(6, 6, '2026-07-25', '2026-07-30', 2000.00, 'CANCELLED'),
(7, 7, '2026-08-15', '2026-08-20', 2750.00, 'CONFIRMED'),
(8, 8, '2026-07-01', '2026-07-05', 1920.00, 'PENDING'),
(9, 5, '2026-10-05', '2026-10-08', 780.00, 'CONFIRMED'),
(10, 6, '2026-08-20', '2026-08-25', 6000.00, 'CONFIRMED');

-- ==========================================
-- 5. TABELA: archived_bookings (Historia - przeszłość 2026)
-- ==========================================
INSERT INTO archived_bookings (property_id, user_id, property_title, start_date, end_date, total_price, status, archived_at) VALUES
(1, 5, 'Apartament z widokiem na Pałac', '2026-05-01', '2026-05-05', 1400.00, 'COMPLETED', '2026-05-06 01:00:00'),
(2, 6, 'Przytulna kawalerka na Pragas', '2026-04-10', '2026-04-12', 360.00, 'COMPLETED', '2026-04-13 01:00:00'),
(3, 7, 'Nowoczesny Loft blisko Rynku', '2026-05-10', '2026-05-15', 1450.00, 'COMPLETED', '2026-05-16 01:00:00'),
(4, 8, 'Studio na Kazimierzu', '2026-03-20', '2026-03-22', 440.00, 'COMPLETED', '2026-03-23 01:00:00'),
(5, 5, 'Dom nad samym jeziorem', '2026-05-20', '2026-05-25', 3250.00, 'COMPLETED', '2026-05-26 01:00:00'),
(6, 6, 'Chata w lesie', '2026-02-15', '2026-02-20', 2000.00, 'COMPLETED', '2026-02-21 01:00:00'),
(7, 7, 'Apartament Baltic View', '2026-05-01', '2026-05-04', 1650.00, 'COMPLETED', '2026-05-05 01:00:00'),
(8, 8, 'Designerskie mieszkanie przy molo', '2026-04-01', '2026-04-05', 1920.00, 'COMPLETED', '2026-04-06 01:00:00'),
(9, 5, 'Apartament Retro we Wrocławiu', '2026-05-12', '2026-05-15', 780.00, 'COMPLETED', '2026-05-16 01:00:00'),
(10, 6, 'Willa Pod Gwiazdami', '2026-05-01', '2026-05-03', 2400.00, 'COMPLETED', '2026-05-04 01:00:00');

-- ==========================================
-- 6. TABELA: reviews (Opinie - średnie wyliczone matematycznie)
-- ==========================================
INSERT INTO reviews (property_id, client_id, cleanliness_rating, communication_rating, location_rating, value_rating, overall_rating, comment) VALUES
(1, 5, 5, 5, 5, 5, 5.0, 'Idealna czystość i świetny widok! Polecam w 100%.'),
(2, 6, 4, 4, 4, 4, 4.0, 'Bardzo fajne, przytulne mieszkanie. Dobra cena.'),
(3, 7, 5, 4, 5, 4, 4.5, 'Super loft, świetna lokalizacja, chociaż troszkę głośno w nocy.'),
(4, 8, 3, 4, 4, 3, 3.5, 'Lokalizacja super, ale czystość w łazience mogłaby być lepsza.'),
(5, 5, 5, 5, 4, 5, 4.75, 'Cudowny pomost i widok na jezioro. Na pewno wrócimy.'),
(6, 6, 4, 5, 4, 4, 4.25, 'Super cisza w lesie, idealne miejsce na odpoczynek od miasta.'),
(7, 7, 2, 3, 5, 2, 3.0, 'Świetna lokalizacja przy plaży, ale stan mieszkania pozostawia wiele do życzenia.'),
(8, 8, 5, 4, 4, 4, 4.25, 'Bardzo ładny design wnętrza, wygodne łóżko.'),
(9, 5, 4, 4, 5, 5, 4.5, 'Styl retro bardzo klimatyczny, rzut beretem do rynku.'),
(10, 6, 5, 5, 3, 3, 4.0, 'Willa ogromna, basen super, ale kawałek drogi do morza.');

-- ==========================================
-- 7. TABELA: messages (Wiadomości czatu)
-- ==========================================
INSERT INTO messages (property_id, sender_id, receiver_id, content, sent_at) VALUES
(1, 5, 1, 'Dzień dobry, czy w apartamencie jest ekspres do kawy?', '2026-06-10 10:00:00'),
(1, 1, 5, 'Tak, oczywiście! Na miejscu czekają też kapsułki na start.', '2026-06-10 10:05:00'),
(2, 6, 1, 'Czy istnieje możliwość wcześniejszego zameldowania o 12:00?', '2026-06-10 11:15:00'),
(2, 1, 6, 'Niestety, poprzedni goście wychodzą o 11:00 i musimy posprzątać.', '2026-06-10 11:30:00'),
(3, 7, 2, 'Gdzie najlepiej zaparkować samochód pod loftem?', '2026-06-10 12:00:00'),
(3, 2, 7, 'Mamy przypisane miejsce w garażu podziemnym, prześlę kod w SMS.', '2026-06-10 12:10:00'),
(5, 5, 3, 'Czy na pomoście są dostępne wędki?', '2026-06-10 14:00:00'),
(5, 3, 5, 'Dzień dobry, tak, dwie wędki są w schowku na tarasie.', '2026-06-10 14:22:00'),
(7, 7, 4, 'Czy w cenie są zawarte ręczniki plażowe?', '2026-06-10 15:00:00'),
(7, 4, 7, 'Tak, komplet ręczników czeka na Państwa w sypialni.', '2026-06-10 15:05:00');
