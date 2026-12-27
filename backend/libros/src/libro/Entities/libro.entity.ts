import {Column, Entity, PrimaryColumn, PrimaryGeneratedColumn} from 'typeorm'

// Entidad que representa la tabla libros en PostgreSQL.
@Entity('libros')
export class Libro{
    //el id del libro se genera de forma automatica
    @PrimaryGeneratedColumn({
        name: 'id_libro',
        type: 'integer',
    })
    id_libro!:number;

    // ISBN del libro guardado como texto por posibles guiones o formatos especiales.
    @Column({
        name: 'isbn',
        type: 'varchar',
        length: 50,
    })
    ISBN!: string

    //Titulo del libro
    @Column({
        name: 'titulo',
        type: 'varchar',
        length: 200,
    })
    titulo!: string

    //Autor del libro
    @Column({
        name: 'autor',
        type: 'varchar',
        length: 150,
    })
    autor!: string

    //Editorial de libro
    @Column({
        name: 'editorial',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    editorial!: string | null

    //Categoria de libro
    @Column({
        name: 'categoria',
        type: 'varchar',
        length: 100,
    })
    categoria!: string

    //Año del libro
    @Column({
        name: 'anio',
        type: 'integer',
        nullable: true,
    })
    anio!: number | null

    // Cantidad total de ejemplares registrados en biblioteca.
    @Column({
        name: 'cantidad',
        type: 'integer',
        nullable: true,
    })
    cantidad!: number | null

    // Ejemplares actualmente disponibles para prestamos.
    @Column({
        name: 'disponible',
        type: 'integer',
        nullable: true,
    })
    disponible!: number | null
}
