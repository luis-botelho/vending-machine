-- Todo tenant tem linha de configurações do Agente. Sem isso, o cockpit mostra
-- "Conexão pendente" e o toggle de ligar/pausar não tem onde persistir.
-- Aditivo: só insere a linha ausente, nunca altera as existentes.

INSERT INTO public.tenant_settings (tenant_id)
SELECT t.id
FROM public.tenants t
WHERE NOT EXISTS (
    SELECT 1 FROM public.tenant_settings s WHERE s.tenant_id = t.id
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_tenant_id uuid;
BEGIN
    INSERT INTO public.tenants (name, owner_id)
    VALUES (
        coalesce(
            NEW.raw_user_meta_data ->> 'name',
            NEW.raw_user_meta_data ->> 'full_name',
            split_part(coalesce(NEW.email, ''), '@', 1),
            'Minha empresa'
        ),
        NEW.id
    )
    RETURNING id INTO v_tenant_id;

    INSERT INTO public.tenant_members (user_id, tenant_id, role)
    VALUES (NEW.id, v_tenant_id, 'owner');

    INSERT INTO public.tenant_settings (tenant_id)
    VALUES (v_tenant_id);

    RETURN NEW;
END;
$$;
