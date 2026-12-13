using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Dtos;

public class ResenaDto
{
    public string Usuario { get; set; } = "";
    public int Calificacion { get; set; }
    public string Comentario { get; set; } = "";
    public DateTime Fecha { get; set; }
}

public class ResenasProductoDto
{
    public double Promedio { get; set; }
    public int Cantidad { get; set; }
    public List<ResenaDto> Items { get; set; } = new();
    public bool PuedeResenar { get; set; }   // calculado para el usuario logueado
}

public class NuevaResenaDto
{
    [Range(1, 5, ErrorMessage = "La calificación debe ser de 1 a 5.")]
    public int Calificacion { get; set; }

    [Required(ErrorMessage = "El comentario es obligatorio.")]
    [StringLength(500, ErrorMessage = "El comentario puede tener hasta 500 caracteres.")]
    public string Comentario { get; set; } = "";
}
