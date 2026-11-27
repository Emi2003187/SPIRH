-- Crear o reemplazar la función del trigger
CREATE OR REPLACE FUNCTION manage_asistencia_update()
RETURNS TRIGGER AS $$
BEGIN
    -- Si la operación es un UPDATE
    IF (TG_OP = 'UPDATE') THEN
        -- Verificar si el campo HoraSalida ya tiene un valor
        IF OLD."HoraSalida" IS NOT NULL THEN
            -- Si HoraSalida ya tiene un valor, prevenir la actualización
            RAISE EXCEPTION 'No se puede actualizar el registro de entrada para el empleado con ID % en la fecha % porque ya tiene una salida registrada', NEW."Empleado_id", CURRENT_DATE;
        ELSE
            -- Si HoraSalida es NULL, actualizar HoraSalida
            NEW."HoraSalida" := NEW."HoraLlegada";

            -- Determinar el estado basado en HoraLlegada
            -- Obtener el horario de entrada del empleado
            DECLARE
                hora_entrada TIME;
            BEGIN
                SELECT h."HoraEntrada"
                INTO hora_entrada
                FROM "emp_Horario" h
                JOIN "emp_empleado" e ON e."Horario_id" = h."HorarioID"
                WHERE e."EmpleadoID" = NEW."Empleado_id";

                -- Si no se encuentra el horario, lanzar un error
                IF hora_entrada IS NULL THEN
                    RAISE EXCEPTION 'No se encontró horario para el empleado con ID %', NEW."Empleado_id";
                END IF;

                -- Determinar el estado basado en HoraLlegada
                IF NEW."HoraLlegada" IS NULL THEN
                    NEW."Estado" := 'Ausente';
                ELSIF NEW."HoraLlegada" <= hora_entrada THEN
                    NEW."Estado" := 'Presente';
                ELSIF NEW."HoraLlegada" <= hora_entrada + INTERVAL '15 minutes' THEN
                    NEW."Estado" := 'Justificado';
                ELSE
                    NEW."Estado" := 'Tarde';
                END IF;
            END;
        END IF;

        RETURN NEW;
    ELSE
        -- Si la operación es un INSERT, permitir la inserción
        -- Establecer HoraSalida como NULL en el primer registro (entrada)
        NEW."HoraSalida" := NULL;

        -- Determinar el estado basado en HoraLlegada
        -- Obtener el horario de entrada del empleado
        DECLARE
            hora_entrada TIME;
        BEGIN
            SELECT h."HoraEntrada"
            INTO hora_entrada
            FROM "emp_Horario" h
            JOIN "emp_empleado" e ON e."Horario_id" = h."HorarioID"
            WHERE e."EmpleadoID" = NEW."Empleado_id";

            -- Si no se encuentra el horario, lanzar un error
            IF hora_entrada IS NULL THEN
                RAISE EXCEPTION 'No se encontró horario para el empleado con ID %', NEW."Empleado_id";
            END IF;

            -- Determinar el estado basado en HoraLlegada
            IF NEW."HoraLlegada" IS NULL THEN
                NEW."Estado" := 'Ausente';
            ELSIF NEW."HoraLlegada" <= hora_entrada THEN
                NEW."Estado" := 'Presente';
            ELSIF NEW."HoraLlegada" <= hora_entrada + INTERVAL '15 minutes' THEN
                NEW."Estado" := 'Justificado';
            ELSE
                NEW."Estado" := 'Tarde';
            END IF;
        END;

        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Crear el trigger
CREATE TRIGGER trg_manage_asistencia_update
BEFORE INSERT OR UPDATE ON "emp_Asistencia"
FOR EACH ROW
EXECUTE FUNCTION manage_asistencia_update();



-- Crear o reemplazar la función del trigger
CREATE OR REPLACE FUNCTION update_estado_on_logout()
RETURNS TRIGGER AS $$
BEGIN
    -- Verificar si la acción es un cierre de sesión
    IF TG_OP = 'UPDATE' THEN
        -- Actualizar el campo Estado a 'Inactivo' cuando se cierra la sesión
        NEW."Estado" := 'Inactivo';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- Crear el trigger
CREATE TRIGGER trg_update_estado_on_logout
AFTER UPDATE OF "UltimoInicioSesion" ON "emp_Credenciales"
FOR EACH ROW
WHEN (OLD."UltimoInicioSesion" IS DISTINCT FROM NEW."UltimoInicioSesion")
EXECUTE FUNCTION update_estado_on_logout();





--PARA REALIZAR PRUEBAS:


--PARA INSERTAR LA ENTRADA (SOLO SE PUEDE INSERTAR UNA ENTRADA POR DIA)
INSERT INTO "emp_Asistencia" ("Fecha", "HoraLlegada", "Empleado_id")
VALUES (CURRENT_DATE, '07:16:00', 1);



--Actualiza la hora de salida
UPDATE "emp_Asistencia"
SET "HoraSalida" = '15:00:00'
WHERE "Fecha" = CURRENT_DATE
AND "Empleado_id" = 1;


select * from "emp_Asistencia"
