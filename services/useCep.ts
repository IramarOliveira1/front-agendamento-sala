import { useState } from 'react';
import { message } from 'antd';

import axios from 'axios';

export interface ViaCepResponse {
    cep: string
    logradouro: string
    complemento: string
    unidade: string
    bairro: string
    localidade: string
    uf: string
    estado: string
    regiao: string
    ibge: string
    gia: string
    ddd: string
    siafi: string
}

export const useCep = (form: any) => {
    const [loading, setLoading] = useState(false);

    const fetchCep = async (cepValue: string) => {
        const cep = cepValue.replace(/\D/g, '');

        if (cep.length !== 8) return;

        setLoading(true);
        try {
            const { data } = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);

            if (data?.erro) {
                return message.error('Não conseguimos localizar o CEP informado. Preencha o endereço manualmente, por favor');
            }

            form.setFieldsValue({
                address: data.logradouro,
                neighborhood: data.bairro,
                city: data.localidade,
                state: data.uf,
            });

        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message || "Erro na comunicação com o servidor.");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        } finally {
            setLoading(false);
        }
    };

    return { fetchCep, loading };
};