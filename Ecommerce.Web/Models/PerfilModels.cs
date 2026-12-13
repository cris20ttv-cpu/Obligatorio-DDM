using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Web.Models;

public class PerfilDto
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string Nombre { get; set; } = "";

    [Required(ErrorMessage = "El apellido es obligatorio.")]
    [StringLength(50, ErrorMessage = "Máximo 50 caracteres.")]
    public string Apellido { get; set; } = "";

    public string Email { get; set; } = "";
}

public class DireccionDto
{
    public int Id { get; set; }

    [Required(ErrorMessage = "La calle es obligatoria.")]
    [StringLength(100, ErrorMessage = "Máximo 100 caracteres.")]
    public string Calle { get; set; } = "";

    [Required(ErrorMessage = "El número es obligatorio.")]
    [StringLength(10, ErrorMessage = "Máximo 10 caracteres.")]
    public string Numero { get; set; } = "";

    [Required(ErrorMessage = "La ciudad es obligatoria.")]
    [StringLength(60, ErrorMessage = "Máximo 60 caracteres.")]
    public string Ciudad { get; set; } = "";

    [Required(ErrorMessage = "El departamento es obligatorio.")]
    [StringLength(60, ErrorMessage = "Máximo 60 caracteres.")]
    public string Departamento { get; set; } = "";

    [Required(ErrorMessage = "El código postal es obligatorio.")]
    [StringLength(10, ErrorMessage = "Máximo 10 caracteres.")]
    public string CodigoPostal { get; set; } = "";

    public string Texto => $"{Calle} {Numero}, {Ciudad}, {Departamento} ({CodigoPostal})";
}
