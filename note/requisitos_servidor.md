# Requisitos

## 1. Líneas de transporte
- Referencia de tarjeta (ID)
- Ruta ida
- Ruta vuelta
- Referencia de transporte (`ID_TRANS`)
  - Permite diferenciar el mismo transporte con distinto costo o tipo de costo

## 2. Transporte
- Tipo de transporte (colectivo, bus, taxi, etc.)
- Costo del transporte
- Tipo de costo (pago por hora, fijo, etc.)
- Horario
- Metadata:
  - Empresa
  - Otros datos asociados

## 3. Bloques indexados
- Parámetros:
  - Lugar de destino (coordenadas)
  - Ubicación actual (coordenadas)
- Retorno:
  - Lista de referencias de líneas (`ID`)