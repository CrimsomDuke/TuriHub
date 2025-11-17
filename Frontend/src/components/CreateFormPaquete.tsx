import React, {useState} from "react";

interface PaqueteFormData {
    titulo: string;
    descripcion: string;
    referencia: string;
    fechaInicio: Date;
    fechaFin: Date;
    precio: number;
    limitePersonas: number;
    incluyeComida: boolean;
    incluyeHospedaje: boolean;
    incluyeTransporte: boolean;
    localizacionId: string;
    tipoTurismoNombre: string;
    guiaId: string;
    imagenes: File[];
}

interface CreateFormPaqueteprops{
    onSubmit: (data: PaqueteFormData) => void;
    onCancel: () => void;
    initialData?: Partial<PaqueteFormData>;
    loading?: boolean;
}

export default function CreateFormPaquete({
    onSubmit,
    onCancel,
    initialData = {},
    loading = false,
}: CreateFormPaqueteprops) {
  const [formData, setFormData] = useState<PaqueteFormData>({
    titulo: initialData.titulo || '',
    descripcion: initialData.descripcion || '',
    precio: initialData.precio || 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === 'precio' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };
}