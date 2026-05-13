const VEGPONT = "https://fakestoreapi.com/products";
const OLDAL = "https://fruhuszar.github.io/js_fakestore/";

function betoltTermekek(){
    cy.intercept("GET", VEGPONT).as("getProducts");
    cy.visit(OLDAL);
    cy.get("#termekek").click();
}

describe("passes", () =>{
    isFinite("passes", ()=>{
        cy.visit(OLDAL);
    });
});

describe("termékek lekérése végpontról", () =>{
    beforeEach(() => {
        betoltTermekek();
    });

    it("hálózati válasz", () =>{
        cy.wait("@getProducts").its("response.statusCode").should("eq", 200);
    });

    it("megjeleníti a termékeket", () => {
        cy.wait("@getProducts");
        cy.get(".card").should("have.length.greaterThan", 0);
    });
});

describe("hibakezelés", () =>{
    it("500-as hibaüzenet", () =>{
        cy.intercept("GET", VEGPONT, {
            statusCode: 500,
            body: {error: "Internal Server Error"},
        }).as("getProductsError");
        cy.visit(OLDAL);
        cy.get ("#termekek").click();
        cy.wait("@getProductsError");
        cy.get(".error-message")
        cy.should("be.visible")
        cy.and("contain", "Hiba történt a termékek lekérése során.");
    });

    it("404 esetén is kezelve van a hiba", () =>{
        cy.intercept("GET", VEGPONT, {
            statusCode: 404,
            body: {error: "Server was not found"},
        }).as("getProductsError");
        cy.visit(OLDAL);
        cy.get ("#termekek").click();
        cy.wait("@getProductsError");
        cy.get(".error-message")
        cy.should("be.visible")
        cy.and("contain", "Hiba történt a termékek lekérése során.")
    });

    it("hálózati hiba esetén (offline) fallback üzenet", () =>{
        cy.intercept("GET", VEGPONT, {
            forceNetworkError: true
        }).as("networkError");
        cy.visit(OLDAL);
        cy.get("#termekek").click();
        cy.wait("@networkError");
        cy.get(".error-message")
        cy.should("be.visible")
        cy.and("contain", "Hiba történt a termékek lekérése során.")
    });
});

