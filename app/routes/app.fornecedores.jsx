import { useState, useEffect } from "react";
import { useLoaderData, useFetcher } from "react-router";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  
  const fornecedores = await prisma.fornecedor.findMany();
  
  // Buscar locations (locais) diretamente da API do Shopify
  const response = await admin.graphql(
    `#graphql
      query {
        locations(first: 250) {
          edges {
            node {
              id
              name
              address {
                address1
                address2
                city
                province
                zip
                country
              }
            }
          }
        }
      }`
  );
  
  const responseJson = await response.json();
  const lojas = responseJson.data?.locations?.edges?.map(edge => ({
    id: edge.node.id,
    shop: edge.node.name,
    address: edge.node.address
  })) || [];
  
  return { fornecedores, lojas };
};

export const action = async ({ request }) => {
  try {
    const data = await request.json();

    if (data.type === "create") {
      await prisma.fornecedor.create({
        data: {
          nome: data.fornecedor.nome,
          cnpj: data.fornecedor.cnpj,
          email: data.fornecedor.email,
          telefone: data.fornecedor.telefone,
          cepRanges: data.fornecedor.cepRanges || null,
          shop: data.fornecedor.shop || null,
        },
      });
    } else if (data.type === "update") {
      await prisma.fornecedor.update({
        where: { id: Number(data.fornecedor.id) },
        data: {
          nome: data.fornecedor.nome,
          cnpj: data.fornecedor.cnpj,
          email: data.fornecedor.email,
          telefone: data.fornecedor.telefone,
          cepRanges: data.fornecedor.cepRanges || null,
          shop: data.fornecedor.shop || null,
        },
      });
    } else if (data.type === "delete") {
      await prisma.fornecedor.delete({ where: { id: Number(data.id) } });
    }

    const fornecedores = await prisma.fornecedor.findMany();
    return { fornecedores };
  } catch (error) {
    return { error: error.message };
  }
};

export default function FornecedoresPage() {
  const loaderData = useLoaderData();
  const fetcher = useFetcher();
  const [fornecedores, setFornecedores] = useState(loaderData?.fornecedores || []);
  const [lojas, setLojas] = useState(loaderData?.lojas || []);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const cepRangesPattern = "01000000-19999999,20000001-29999999";

  const [formDataWithCep, setFormDataWithCep] = useState({
    nome: "",
    cnpj: "",
    email: "",
    telefone: "",
    cepRanges: "",
    shop: "",
  });

  // Update fornecedores when fetcher returns data
  useEffect(() => {
    if (fetcher.data?.fornecedores) {
      setFornecedores(fetcher.data.fornecedores);
      if (showModal) {
        closeModal();
      }
      setSuccessMessage("Operation completed successfully.");
      setTimeout(() => setSuccessMessage(null), 3000);
    }
    if (fetcher.data?.error) {
      setErrorMessage(fetcher.data.error);
      setTimeout(() => setErrorMessage(null), 3000);
    }
  }, [fetcher.data]);

  const openModal = (fornecedor = null) => {
    if (fornecedor) {
      setEditingId(fornecedor.id);
      setFormDataWithCep({
        nome: fornecedor.nome,
        cnpj: fornecedor.cnpj,
        email: fornecedor.email,
        telefone: fornecedor.telefone,
        cepRanges: fornecedor.cepRanges || cepRangesPattern,
        shop: fornecedor.shop || "",
      });
    } else {
      setEditingId(null);
      setFormDataWithCep({ nome: "", cnpj: "", email: "", telefone: "", cepRanges: cepRangesPattern, shop: "" });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormDataWithCep({ nome: "", cnpj: "", email: "", telefone: "", cepRanges: cepRangesPattern, shop: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = editingId
      ? { type: "update", fornecedor: { ...formDataWithCep, id: editingId } }
      : { type: "create", fornecedor: formDataWithCep };

    fetcher.submit(payload, {
      method: "POST",
      encType: "application/json",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this supplier?")) return;

    fetcher.submit(
      { type: "delete", id },
      {
        method: "POST",
        encType: "application/json",
      }
    );
  };

  return (
    <s-page title="Fornecedores">
      {successMessage && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 1100 }}>
          <div style={{ background: '#059669', color: 'white', padding: '10px 14px', borderRadius: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            {successMessage}
          </div>
        </div>
      )}
      {errorMessage && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 1100 }}>
          <div style={{ background: '#dc2626', color: 'white', padding: '10px 14px', borderRadius: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            {errorMessage}
          </div>
        </div>
      )}
      <div style={{ padding: '20px' }}>
        {/* Cabeçalho com título e botão */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h1 style={{ fontSize: '24px', fontWeight: '600', margin: 0 }}>
            Gerenciar Fornecedores
          </h1>
          <button 
            onClick={() => openModal()} 
            style={{
              padding: '10px 20px',
              backgroundColor: '#008060',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#006e52'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#008060'}
          >
            + Novo Fornecedor
          </button>
        </div>

        {/* Tabela de fornecedores */}
        <div style={{ 
          backgroundColor: 'white', 
          border: '1px solid #e1e3e5',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
            <thead style={{
              backgroundColor: '#f6f6f7',
              borderBottom: '1px solid #e1e3e5'
            }}>
              <tr>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Nome</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>CNPJ</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Email</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Telefone</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>Loja</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '13px' }}>CEP</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '13px' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {fornecedores.map((fornecedor, index) => (
                <tr 
                  key={fornecedor.id}
                  style={{
                    borderBottom: index < fornecedores.length - 1 ? '1px solid #e1e3e5' : 'none',
                    backgroundColor: 'white'
                  }}
                >
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{fornecedor.nome}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{fornecedor.cnpj}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{fornecedor.email}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{fornecedor.telefone}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>{fornecedor.shop || '-'}</td>
                  <td style={{ padding: '12px 16px', fontSize: '14px', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={fornecedor.cepRanges || ''}>
                    {fornecedor.cepRanges ? (fornecedor.cepRanges.length > 15 ? fornecedor.cepRanges.slice(0, 15) + '...' : fornecedor.cepRanges) : '-'}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button 
                        onClick={() => openModal(fornecedor)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: 'white',
                          color: '#202223',
                          border: '1px solid #c9cccf',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '500'
                        }}
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDelete(fornecedor.id)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#d82c0d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '500'
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
          }}>
            <form onSubmit={handleSubmit}>
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e1e3e5'
              }}>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                  {editingId ? "Editar Fornecedor" : "Novo Fornecedor"}
                </h2>
              </div>

              <div style={{ padding: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={formDataWithCep.nome}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, nome: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      CNPJ *
                    </label>
                    <input
                      type="text"
                      value={formDataWithCep.cnpj}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, cnpj: e.target.value })}
                      placeholder="00.000.000/0000-00"
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formDataWithCep.email}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, email: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      Telefone *
                    </label>
                    <input
                      type="text"
                      value={formDataWithCep.telefone}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, telefone: e.target.value })}
                      placeholder="(00) 00000-0000"
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      Loja *
                    </label>
                    <select
                      value={formDataWithCep.shop}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, shop: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                        backgroundColor: 'white'
                      }}
                    >
                      <option value="">Selecione uma loja</option>
                      {lojas.map((loja) => (
                        <option key={loja.id} value={loja.shop}>
                          {loja.shop}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                      CEP (intervalos)
                    </label>
                    <input
                      type="text"
                      value={formDataWithCep.cepRanges}
                      onChange={(e) => setFormDataWithCep({ ...formDataWithCep, cepRanges: e.target.value })}
                      placeholder={cepRangesPattern}
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #c9cccf',
                        borderRadius: '4px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                    <div style={{ marginTop: '6px', fontSize: '12px', color: '#6b7280' }}>
                      Formato: ex. {cepRangesPattern}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{
                padding: '16px 24px',
                borderTop: '1px solid #e1e3e5',
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end'
              }}>
                <button
                  type="button"
                  onClick={closeModal}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: 'white',
                    color: '#202223',
                    border: '1px solid #c9cccf',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#008060',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  {editingId ? "Salvar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </s-page>
  );
}
