import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './Cards.module.css';

const Cards = () => {
  const [books, setBooks] = useState([]);
  const [editBook, setEditBook] = useState(null);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [isbn, setIsbn] = useState('');
  const [availableCopies, setAvailableCopies] = useState('');

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/books/');
      const json = await response.json();
      setBooks(json);
    } catch (error) {
      console.error('Error fetching books:', error);
      alert('Failed to load books.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleEditClick = (book) => {
    setEditBook(book);
    setTitle(book.title);
    setAuthor(book.author);
    setCategory(book.category || '');
    setIsbn(book.isbn);
    setAvailableCopies(book.available_copies.toString());
  };

  const handleClose = () => {
    setEditBook(null);
    setTitle('');
    setAuthor('');
    setCategory('');
    setIsbn('');
    setAvailableCopies('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const updatedFields = {
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      isbn: isbn.trim(),
      available_copies: Number(availableCopies),
    };

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${editBook.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      });

      if (response.ok) {
        const updatedBook = await response.json();
        setBooks((prevBooks) =>
          prevBooks.map((book) =>
            book.id === updatedBook.id ? updatedBook : book
          )
        );
        handleClose();
      } else {
        const errorText = await response.text();
        console.error('Failed to update book:', errorText);
        alert(' Failed to update book. Please try again.');
      }
    } catch (error) {
      console.error('Error updating book:', error);
      alert('An error occurred while updating the book.');
    }
  };

  const handleDelete = async (bookId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this book?');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${bookId}/`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setBooks((prevBooks) => prevBooks.filter((book) => book.id !== bookId));
        alert(' Book deleted successfully.');
      } else {
        const errorText = await response.text();
        console.error('Delete failed:', errorText);
        alert('Failed to delete book.');
      }
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('An error occurred while deleting the book.');
    }
  };

  return (
    <>
      {loading ? (
        <p>Loading books...</p>
      ) : (
        <div className={styles.container}>
          {books.map((book) => (
            <div key={book.id} className={styles.card}>
              <Link to={`/book/${book.id}`} className={styles.cardLink}>
                <img
                  src={
                    book.cover_image
                      ? book.cover_image.startsWith('http')
                        ? book.cover_image
                        : `http://127.0.0.1:8000${book.cover_image}`
                      : 'https://via.placeholder.com/250x350?text=No+Image'
                  }
                  alt={book.title}
                  className={styles.cover}
                />
                <h2>{book.title}</h2>
                <p><strong>Author:</strong> {book.author}</p>
                <p><strong>Category:</strong> {book.category}</p>
                <p><strong>ISBN:</strong> {book.isbn}</p>
              </Link>
              <div className={styles.cardButtons}>
                <button onClick={() => handleEditClick(book)} className={styles.editButton}>Edit</button>
                <button onClick={() => handleDelete(book.id)} className={styles.deleteButton}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editBook && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <form onSubmit={handleSubmit} className={styles.editForm}>
              <h3>Edit Book (Basic Info)</h3>
              <label>
                Title:
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </label>
              <label>
                Author:
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} required />
              </label>
              <label>
                Category:
                <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} />
              </label>
              <label>
                ISBN:
                <input type="text" value={isbn} onChange={(e) => setIsbn(e.target.value)} required />
              </label>
              <label>
                Available Copies:
                <input
                  type="number"
                  value={availableCopies}
                  onChange={(e) => setAvailableCopies(e.target.value)}
                  min="0"
                  required
                />
              </label>
              <div className={styles.buttonGroup}>
                <button type="submit">Save</button>
                <button type="button" onClick={handleClose}>Cancel</button>
              </div>
              {/* <p className={styles.note}>To edit image, description, or tags, go to the book details page.</p> */}
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Cards;