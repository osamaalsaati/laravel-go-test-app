package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestProductsPageListsProducts(t *testing.T) {
	client := tests.New(t)
	client.Create(factories.Product, func(product *models.Product) {
		product.Name = "Keyboard"
	})

	client.Get("/").AssertOK().AssertInertia("Products/Index").AssertProp("products.0.name", "Keyboard")
	client.Get("/products").AssertOK().AssertInertia("Products/Index")
}

func TestProductsCanBeCreated(t *testing.T) {
	client := tests.New(t)

	client.Post("/products", url.Values{
		"name": {"Keyboard"}, "description": {"Mechanical"},
		"price": {"125"}, "quantity": {"7"},
	}).AssertRedirect("/products")

	client.AssertDatabaseHas("products", db.Values{
		"name": "Keyboard", "description": "Mechanical", "price": 125, "quantity": 7,
	})
}

func TestProductsCanBeUpdated(t *testing.T) {
	client := tests.New(t)
	product := client.Create(factories.Product)

	client.Put(fmt.Sprintf("/products/%d", product.ID), url.Values{
		"name": {"Mouse"}, "description": {"Wireless"},
		"price": {"80"}, "quantity": {"9"},
	}).AssertRedirect("/products")

	client.AssertDatabaseHas("products", db.Values{
		"id": product.ID, "name": "Mouse", "price": 80, "quantity": 9,
	})
}

func TestProductsCanBeDeleted(t *testing.T) {
	client := tests.New(t)
	product := client.Create(factories.Product)

	client.Delete(fmt.Sprintf("/products/%d", product.ID)).AssertRedirect("/products")
	client.AssertModelMissing(&product)
}

func TestInvalidProductsAreRejected(t *testing.T) {
	client := tests.New(t)

	client.Post("/products", url.Values{
		"name": {""}, "price": {"-1"}, "quantity": {"-2"},
	}).AssertInvalid("name", "price", "quantity")

	client.AssertDatabaseEmpty("products")
}
