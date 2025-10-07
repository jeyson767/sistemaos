-- Insertar productos de ejemplo
INSERT INTO products (code, name, description, unit) VALUES
('PROD001', 'Tornillo M6x20', 'Tornillo hexagonal M6 x 20mm', 'PCS'),
('PROD002', 'Tuerca M6', 'Tuerca hexagonal M6', 'PCS'),
('PROD003', 'Arandela M6', 'Arandela plana M6', 'PCS'),
('PROD004', 'Cable 2.5mm', 'Cable eléctrico 2.5mm²', 'MTS'),
('PROD005', 'Conector RJ45', 'Conector RJ45 Cat6', 'PCS'),
('PROD006', 'Tubo PVC 20mm', 'Tubo PVC 20mm x 3m', 'PCS'),
('PROD007', 'Interruptor Simple', 'Interruptor simple 10A', 'PCS'),
('PROD008', 'Tomacorriente Doble', 'Tomacorriente doble con tierra', 'PCS'),
('PROD009', 'Cinta Aislante', 'Cinta aislante negra 19mm', 'ROLL'),
('PROD010', 'Fusible 10A', 'Fusible cilíndrico 10A', 'PCS')
ON CONFLICT (code) DO NOTHING;
