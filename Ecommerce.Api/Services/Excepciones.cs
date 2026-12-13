namespace Ecommerce.Api.Services;

// Los services lanzan estas excepciones cuando no se cumple una regla.
// Program.cs las convierte en respuestas 400 / 404 con el mensaje.
public class ReglaNegocioException : Exception
{
    public ReglaNegocioException(string mensaje) : base(mensaje) { }
}

public class NoEncontradoException : Exception
{
    public NoEncontradoException(string mensaje) : base(mensaje) { }
}
