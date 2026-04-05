// sampleCode.js
// Example C++ code shown in the textarea by default.

export const SAMPLE_CPP = `#include <string>
#include <vector>

// Abstract base class
class Shape {
public:
    virtual double area() = 0;
    virtual double perimeter() = 0;
    virtual void draw() = 0;
    std::string color;

protected:
    int borderWidth;
};

// Derived class: Circle
class Circle : public Shape {
public:
    Circle(double r);
    double area() override;
    double perimeter() override;
    void draw() override;

private:
    double radius;
};

// Derived class: Rectangle
class Rectangle : public Shape {
public:
    Rectangle(double w, double h);
    double area() override;
    double perimeter() override;
    void draw() override;

private:
    double width;
    double height;
};

// Canvas holds multiple shapes
class Canvas {
public:
    void addShape(Shape* s);
    void renderAll();
    void clear();

private:
    std::vector<Shape*> shapes;
    int canvasWidth;
    int canvasHeight;
};

// ColorPalette is used by Canvas
class ColorPalette {
public:
    std::string getPrimaryColor();
    std::string getSecondaryColor();

private:
    std::string primary;
    std::string secondary;
};
`;